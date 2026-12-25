'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { TurnError } from '@/app/api/turn/turn'
import { homePack, learnPack, sellerLine, soundGuide, withPrice } from '@/content'
import { coach, POCKET } from '@/content/coach'
import { openStall, resumeGame, sendTurn, type OpenGame, type Speech } from '@/data/api'
import type { Pair } from '@/data/languages'
import type { HaggleState, LineId, StallId } from '@/engine/types'
import { play, stopAudio, unlockAudio } from '@/voice/player'
import { startRecording, type Recording } from '@/voice/recorder'
import { auntyClip, phraseClip, sellerClip } from '@/voice/recordings'

type Phase = 'opening' | 'closed' | 'idle' | 'starting' | 'listening' | 'thinking' | 'replying'
type Line = LineId | 'gossip'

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

type View = { state: HaggleState; line: Line; reply?: string }

/** Everything that happens at a stall: opening it, talking, and hearing the answer. */
export function useStall(stall: StallId, pair: Pair, resumeId?: string, code?: string) {
  const learn = learnPack(pair.learn)
  const home = homePack(pair.home)

  const [phase, setPhase] = useState<Phase>('opening')
  const [view, setView] = useState<View>()
  const [advice, setAdvice] = useState<ReturnType<typeof coach>>()
  const [said, setSaid] = useState(false)
  const [talker, setTalker] = useState<'seller' | 'aunty'>()
  const [notice, setNotice] = useState<string>()
  const [canSpeak, setCanSpeak] = useState(true)
  const [heard, setHeard] = useState<string>()
  const [pocketOpen, setPocketOpen] = useState(false)
  /** Looking in the pocket counts as help until the next turn is over, even if it is closed again. */
  const [peeked, setPeeked] = useState(false)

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
      setTalker('seller')
      await Promise.all([play(clip), wait(READING_MS)])
      if (!current()) return

      if (!coached) {
        setPhase('idle')
        setTalker(undefined)
        return
      }
      const whisper = coach(next.state, next.line === 'gossip' ? undefined : next.line)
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
        const game: OpenGame = (resume && (await resumeGame(resume))) || (await openStall(stall, pair, code))
        gameId.current = game.gameId
        // In the address, so that a reload comes back to this game.
        const address = new URLSearchParams({ ...(code && { c: code }), game: game.gameId })
        window.history.replaceState(null, '', `?${address}`)
        const line = game.line ?? 'open'
        setAdvice(coached ? coach(game.state) : undefined)
        await talk({ state: game.state, line }, sellerClip(learn, stall, line, game.state.price))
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

  useEffect(
    () => () => {
      clearTimeout(autoStop.current)
      recording.current?.cancel()
      stopAudio()
    },
    [],
  )

  async function send(speech: Speech) {
    setPhase('thinking')
    const result = await sendTurn(gameId.current, speech, coached || peeked)
    if ('error' in result) {
      if (result.error === 'limit') setCanSpeak(false)
      setNotice(NOTICES[result.error])
      setPhase('idle')
      return
    }
    if ('clip' in speech) setHeard(result.heard)
    setPocketOpen(false)
    setPeeked(false)
    setSaid(result.phraseId !== undefined && result.phraseId === advice?.phraseId)
    const clip = result.reply
      ? `data:audio/mpeg;base64,${result.reply.audio}`
      : sellerClip(learn, stall, result.line, result.state.price)
    await talk({ state: result.state, line: result.line, reply: result.reply?.text }, clip)
  }

  function interrupt() {
    unlockAudio()
    scene.current++
    stopAudio()
    setTalker(undefined)
    setNotice(undefined)
    setHeard(undefined)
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
      recording.current = await startRecording()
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
    void send({ phraseId })
  }

  function hearPhrase(phraseId: string) {
    if (phase !== 'idle') return
    interrupt()
    void play(phraseClip(pair.learn, phraseId))
  }

  const withMeaning = (id: string) => {
    const phrase = learn.phrases.find((p) => p.id === id)!
    return { id, text: phrase.text, sound: soundGuide(phrase, pair.learn, pair.home), meaning: home.meanings[id] }
  }
  const speech = view && {
    learn:
      view.reply ??
      (view.line === 'gossip'
        ? withPrice(learn, learn.gossip, view.state.price)
        : sellerLine(learn, stall, view.line, view.state.price)),
    home: view.reply
      ? undefined
      : view.line === 'gossip'
        ? withPrice(home, home.gossip, view.state.price)
        : sellerLine(home, stall, view.line, view.state.price),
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
    heard,
    canSpeak,
    pocket: pocketOpen || !canSpeak ? POCKET.map(withMeaning) : undefined,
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
      void open()
    },
  }
}
