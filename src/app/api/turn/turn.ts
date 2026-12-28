import { learnPack, phrasesAt } from '@/content'
import type { LearnPack } from '@/content/types'
import type { GameStore, TurnResult } from '@/data/games'
import { play } from '@/engine/game'
import type { GameState, PlaceId, StallId } from '@/engine/types'
import { judge } from '@/voice/judge'
import type { Lang } from '@/voice/lang'
import type { Sarvam } from '@/voice/sarvam'
import { sellerVoice } from '@/voice/voices'

/** Shorter than this is a slip of the finger, not speech. */
const MIN_CLIP_MS = 400
const MIN_CLIP_BYTES = 2048
const PATIENCE_MS = 8000
const VOICE_PATIENCE_MS = 4000

export type TurnInput = {
  gameId: string
  turnKey: string
  clip?: Blob
  clipMs?: number
  phraseId?: string
  /** The language the player knows. */
  home: Lang
  /** True if the phrase was on screen or whispered. */
  helped: boolean
}

type Deps = { store: GameStore; sarvam: Pick<Sarvam, 'transcribe' | 'askJson' | 'speak'> }
export type TurnError = 'silent' | 'limit' | 'slow' | 'busy' | 'missing' | 'bad_request'
/** `reply` is a freshly spoken answer (base64 MP3). Without it, play the recording for `line`. */
export type TurnBody = TurnResult & { reply?: { text: string; meaning?: string; audio: string } }
type Response = { status: number; body: TurnBody | { error: TurnError } }

const refuse = (status: number, error: TurnError): Response => ({ status, body: { error } })

function within<T>(ms: number, work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout>
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('took too long')), ms)
  })
  return Promise.race([work, late]).finally(() => clearTimeout(timer))
}

const keyterms = (pack: LearnPack, place: PlaceId) =>
  [...phrasesAt(pack, place).map((p) => p.text), ...Object.values(pack.numbers)].slice(0, 50)

async function speakReply(sarvam: Deps['sarvam'], text: string, pack: LearnPack, stall: StallId) {
  try {
    const speech = sarvam.speak(text, pack.lang, sellerVoice(pack.lang, stall))
    const bytes = await within(
      VOICE_PATIENCE_MS,
      speech.then((stream) => new globalThis.Response(stream).arrayBuffer()),
    )
    return bytes.byteLength > 0 ? { text, audio: Buffer.from(bytes).toString('base64') } : undefined
  } catch {
    return undefined
  }
}

/** One go at haggling: hear it, work out what it meant, let the engine answer, save it. */
export async function playTurn({ store, sarvam }: Deps, user: string, input: TurnInput): Promise<Response> {
  const { gameId, turnKey, clip } = input
  if (clip && (clip.size < MIN_CLIP_BYTES || (input.clipMs ?? 0) < MIN_CLIP_MS)) return refuse(422, 'silent')

  const claim = await store.startTurn(user, gameId, turnKey, Boolean(clip))
  if (claim.status === 'missing') return refuse(404, 'missing')
  if (claim.status === 'busy') return refuse(409, 'busy')
  if (claim.status === 'limit') return refuse(429, 'limit')
  if (claim.status === 'done') return { status: 200, body: claim.result }

  const giveUp = async (status: number, error: TurnError) => {
    await store.cancelTurn(gameId, turnKey)
    return refuse(status, error)
  }

  const { state } = claim
  const pack = learnPack(claim.learn)

  let heard: string
  let verdict: Awaited<ReturnType<typeof judge>>
  if (clip) {
    const listen = async (before: GameState) => {
      const words = await sarvam.transcribe(clip, pack.lang, keyterms(pack, before.stall))
      return { words, verdict: words.trim() ? await judge(words, pack, before, input.home, sarvam.askJson) : null }
    }
    try {
      const result = await within(PATIENCE_MS, listen(state))
      if (!result.verdict) return giveUp(422, 'silent')
      heard = result.words
      verdict = result.verdict
    } catch (error) {
      // Only the kind of failure is logged, never what the player said.
      const code = (error as { statusCode?: number }).statusCode
      console.error('turn failed:', code ?? (error instanceof Error ? error.name : 'unknown error'))
      return giveUp(503, 'slow')
    }
  } else {
    const phrase = phrasesAt(pack, state.stall).find((p) => p.id === input.phraseId)
    if (!phrase) return giveUp(400, 'bad_request')
    heard = phrase.text
    verdict = { move: { kind: phrase.kind, amount: phrase.amount }, phraseId: phrase.id, wrongLanguage: false }
  }

  const next = play(state, verdict.move)
  const result: TurnResult = {
    heard,
    ...(verdict.meaning && { meaning: verdict.meaning }),
    state: next.state,
    line: verdict.wrongLanguage ? 'nudge' : next.line,
    ...(verdict.phraseId && { phraseId: verdict.phraseId }),
    wrongLanguage: verdict.wrongLanguage,
  }
  // Tapping a phrase instead of saying it always counts as help.
  if (!(await store.finishTurn(gameId, turnKey, result, input.helped || !clip))) return refuse(503, 'slow')

  const chatty = state.stall === 'morning' || state.stall === 'noon'
  if (result.line !== 'small_talk' || !verdict.reply || !chatty) return { status: 200, body: result }
  const reply = await speakReply(sarvam, verdict.reply, pack, state.stall)
  return { status: 200, body: reply ? { ...result, reply: { ...reply, meaning: verdict.replyMeaning } } : result }
}
