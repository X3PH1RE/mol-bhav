'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { TurnError } from '@/app/api/turn/turn'
import { homePack, learnPack, phrasesAt, soundGuide, spokenLine, type Line } from '@/content'
import { coach, POCKETS } from '@/content/coach'
import { openStall, resumeGame, sendTurn, type Speech } from '@/data/api'
import type { Pair } from '@/data/languages'
import type { GameState, HaggleState, PlaceId } from '@/engine/types'
import { play, stopAudio, unlockAudio } from '@/voice/player'
import { startRecording, type Recording } from '@/voice/recorder'
import { auntyClip, lineClip, phraseClip } from '@/voice/recordings'

type Phase = 'opening' | 'closed' | 'idle' | 'starting' | 'listening' | 'thinking' | 'replying'

const LONGEST_TURN_MS = 8000
/** Long enough to read the seller's line, even with the sound off. */
const READING_MS = 1300

const NOTICES: Record<TurnError | 'no_mic', string> = {
  silent: "I couldn't hear you. Come closer and say it again.",
  slow: 'The market is noisy. Say that again?',
  busy: 'One at a time. Try again in a moment.',
  limit: "That's all your spoken turns for today. You can still tap to say it.",
  no_mic: "I can't use the microphone, so tap and I'll say it for you.",
  missing: 'This stall has closed. Go back to the market and start again.',
  bad_request: "That didn't work. Try again.",
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const isHaggle = (state: GameState): state is HaggleState => state.stall === 'morning' || state.stall === 'noon'

type View = { state: GameState; line: Line; reply?: { text: string; meaning?: string } }

/** Everything that happens at a stall: opening it, talking, and hearing the answer. */
export function useStall(stall: PlaceId, pair: Pair, resumeId?: string, code?: string) {
  const learn = learnPack(pair.learn)
  const home = homePack(pair.home)

  const [phase, setPhase] = useState<Phase>('opening')
  const [view, setView] = useState<View>()
  const [advice, setAdvice] = useState<ReturnType<typeof coach>>()
  const [said, setSaid] = useState(false)
  const [talker, setTalker] = useState<'seller' | 'rival' | 'aunty'>()
  const [notice, setNotice] = useState<string>()
  const [canSpeak, setCanSpeak] = useState(true)
  /** The player's own words, and what they mean in the language they know. */
  const [you, setYou] = useState<{ words: string; meaning?: string }>()
  /** Nobody has taught the selling phrases yet, so Manju anna's note starts open. */
  const startsOpen = stall === 'afternoon'
  const [pocketOpen, setPocketOpen] = useState(startsOpen)
  /** Looking in the pocket counts as help until the next turn is over, even if it is closed again. */
  const [peeked, setPeeked] = useState(startsOpen)

  /** Aunty is only there at the first stall. */
  const coached = stall === 'morning'

  const gameId = useRef('')
  const recording = useRef<Recording>(undefined)
  const autoStop = useRef<ReturnType<typeof setTimeout>>(undefined)
  /** Goes up whenever a new conversation starts, so an old one knows to stop. */
  const scene = useRef(0)

  const talk = useCallback(
    async (next: View, clip: string) => {
      const mine = ++scene.current
      const current = () => scene.current === mine
      setView(next)
      setPhase('replying')
      setTalker(next.line === 'rival_bids' ? 'rival' : 'seller')
      await Promise.all([play(clip), wait(READING_MS)])
      if (!current()) return

      if (!isHaggle(next.state) || !coached) {
        setPhase('idle')
        setTalker(undefined)
        return
      }
      const whisper = coach(next.state, next.line)
      setAdvice(whisper)
      setSaid(false)
      setPhase('idle')
      setTalker('aunty')
      await play(auntyClip(pair.home, whisper.aunty))
      if (current()) setTalker(undefined)
    },
    [coached, pair.home],
  )

  const open = useCallback(
    async (resume?: string) => {
      setPhase('opening')
      setNotice(undefined)
      try {
        const left = resume ? await resumeGame(resume) : null
        // They may have picked another language since, or followed a link to another stall.
        const same = left?.learn === pair.learn && left.state.stall === stall
        const game = same ? left : await openStall(stall, pair, code)
        gameId.current = game.gameId
        // In the address, so that a reload comes back to this game.
        const address = new URLSearchParams({ ...(code && { c: code }), game: game.gameId })
        window.history.replaceState(null, '', `?${address}`)
        const { line } = game
        setAdvice(coached && isHaggle(game.state) ? coach(game.state) : undefined)
        await talk({ state: game.state, line }, lineClip(learn, game.state, line))
      } catch {
        setPhase('closed')
      }
    },
    [coached, code, learn, pair, stall, talk],
  )

  const opened = useRef(false)
  useEffect(() => {
    if (opened.current) return
    opened.current = true
    void open(resumeId)
  }, [open, resumeId])

  const gone = useRef(false)
  useEffect(() => {
    gone.current = false
    return () => {
      gone.current = true
      clearTimeout(autoStop.current)
      recording.current?.cancel()
      stopAudio()
    }
  }, [])

  /** `spoken` is the phrase being spoken for the player, which the answer waits for. */
  async function send(speech: Speech, spoken?: Promise<void>) {
    setPhase('thinking')
    const [result] = await Promise.all([
      sendTurn(gameId.current, speech, { home: pair.home, helped: coached || peeked }),
      spoken,
    ])
    if ('error' in result) {
      if (result.error === 'limit') setCanSpeak(false)
      setNotice(NOTICES[result.error])
      setPhase('idle')
      return
    }
    const meaning = result.phraseId ? home.meanings[result.phraseId] : result.meaning
    setYou({ words: result.heard, meaning })
    setPocketOpen(false)
    setPeeked(false)
    setSaid(result.phraseId !== undefined && result.phraseId === advice?.phraseId)
    const clip = result.reply
      ? `data:audio/mpeg;base64,${result.reply.audio}`
      : lineClip(learn, result.state, result.line)
    await talk({ state: result.state, line: result.line, reply: result.reply }, clip)
  }

  function interrupt() {
    unlockAudio()
    scene.current++
    stopAudio()
    setTalker(undefined)
    setNotice(undefined)
    setYou(undefined)
  }

  async function finishSpeaking() {
    clearTimeout(autoStop.current)
    const current = recording.current
    if (!current) return
    recording.current = undefined
    setPhase('thinking')
    await send(await current.stop())
  }

  async function tapMic() {
    if (phase === 'listening') return finishSpeaking()
    if (phase !== 'idle') return
    interrupt()
    setPhase('starting')
    try {
      const started = await startRecording()
      // They left while the microphone was starting.
      if (gone.current) return started.cancel()
      recording.current = started
    } catch {
      setCanSpeak(false)
      setNotice(NOTICES.no_mic)
      setPhase('idle')
      return
    }
    setPhase('listening')
    autoStop.current = setTimeout(() => void finishSpeaking(), LONGEST_TURN_MS)
  }

  function sayForMe(phraseId: string) {
    if (phase !== 'idle') return
    interrupt()
    void send({ phraseId }, play(phraseClip(pair.learn, phraseId)))
  }

  function hearPhrase(phraseId: string) {
    if (phase !== 'idle') return
    interrupt()
    void play(phraseClip(pair.learn, phraseId))
  }

  const withMeaning = (id: string) => {
    const phrase = phrasesAt(learn, stall).find((p) => p.id === id)!
    return { id, text: phrase.text, sound: soundGuide(phrase, pair.home), meaning: home.meanings[id] }
  }
  const speech = view && {
    learn: view.reply?.text ?? spokenLine(learn, view.state, view.line),
    home: view.reply ? view.reply.meaning : spokenLine(home, view.state, view.line),
    from: view.line === 'rival_bids' ? 'rival' : 'seller',
  }

  return {
    phase,
    state: view?.state,
    speech,
    phrase: advice && withMeaning(advice.phraseId),
    whisper: advice && home.aunty[advice.aunty],
    said,
    talker,
    notice,
    you,
    canSpeak,
    pocket: stall !== 'morning' && (pocketOpen || !canSpeak) ? POCKETS[stall].map(withMeaning) : undefined,
    openPocket: () => {
      setPocketOpen(true)
      setPeeked(true)
    },
    tapMic,
    sayForMe,
    hearPhrase,
    retry: () => open(gameId.current || resumeId),
    playAgain: () => {
      interrupt()
      setPocketOpen(startsOpen)
      setPeeked(startsOpen)
      void open()
    },
  }
}
