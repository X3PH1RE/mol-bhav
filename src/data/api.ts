import type { TurnBody, TurnError } from '@/app/api/turn/turn'
import type { GameState, PlaceId, SpokenLine } from '@/engine/types'
import type { Lang } from '@/voice/lang'
import { ensurePlayer, recheckPlayer } from './browser'
import type { Challenge } from './challenge'
import { GUEST_COOKIE } from './guest'
import type { Khata } from './khata'
import { PAIR_COOKIE, pairCookie, type Pair } from './languages'
import type { Day } from './progress'

export type OpenGame = { gameId: string; state: GameState; line: SpokenLine | 'gossip' }
/** The language may not be the one now being learned. */
export type SavedGame = OpenGame & { learn: Lang }
export type Today = Day & { guest: boolean }
export type OpenKhata = Khata & { pair: Pair; guest: boolean; name: string | null }
export type Speech = { clip: Blob; clipMs: number } | { phraseId: string }

const PATIENCE_MS = 20_000

/** Signs the player in first, and once more if the server says their session has gone. */
async function call(path: string, init?: RequestInit) {
  const send = () => fetch(path, { ...init, signal: AbortSignal.timeout(PATIENCE_MS) })
  await ensurePlayer()
  const response = await send()
  if (response.status !== 401) return response
  await recheckPlayer()
  return send()
}

export async function openStall(stall: PlaceId, pair: Pair, code?: string): Promise<OpenGame> {
  const response = await call('/api/game', { method: 'POST', body: JSON.stringify({ stall, ...pair, code }) })
  if (!response.ok) throw new Error(`Could not open the stall: ${response.status}`)
  return response.json()
}

/** Null if nothing has been saved today. */
export async function shareBest(learn: Lang): Promise<Challenge | null> {
  const response = await call('/api/challenge', { method: 'POST', body: JSON.stringify({ learn }) })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Could not make a link: ${response.status}`)
  return response.json()
}

/** Null if the game is not this player's, or no longer exists. */
export async function resumeGame(gameId: string): Promise<SavedGame | null> {
  const response = await call(`/api/game?id=${encodeURIComponent(gameId)}`)
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Could not resume the game: ${response.status}`)
  return response.json()
}

export async function fetchDay(learn: Lang): Promise<Today> {
  const response = await call(`/api/day?learn=${learn}`)
  if (!response.ok) throw new Error(`Could not read the day: ${response.status}`)
  return response.json()
}

const hasCookie = (name: string) => document.cookie.split('; ').some((cookie) => cookie.startsWith(`${name}=`))

/**
 * On a device where no languages have been chosen, it opens in the ones the player last used, and remembers them.
 * Not for a guest, who may be about to sign in to a khata in another language.
 */
export async function fetchKhata(pair: Pair): Promise<OpenKhata> {
  const chosen = hasCookie(PAIR_COOKIE)
  const response = await call(chosen ? `/api/khata?learn=${pair.learn}` : '/api/khata')
  if (!response.ok) throw new Error(`Could not read the khata: ${response.status}`)
  const khata: OpenKhata = { pair, ...(await response.json()) }
  if (!chosen && !khata.guest) document.cookie = pairCookie(khata.pair)
  return khata
}

/**
 * Brings over what the player earned as a guest before signing in to an account they already had.
 * False if it is still waiting and should be tried again.
 */
export async function collectGuest(): Promise<boolean> {
  if (!hasCookie(GUEST_COOKIE)) return true
  const response = await call('/api/merge', { method: 'POST' }).catch(() => null)
  // 403 means they never finished signing in, so they are still that guest and nothing is missing.
  return response !== null && (response.ok || response.status === 403)
}

export async function deleteKhata() {
  const response = await call('/api/khata', { method: 'DELETE' })
  if (!response.ok) throw new Error(`Could not delete the khata: ${response.status}`)
}

export async function sendTurn(
  gameId: string,
  speech: Speech,
  { home, helped }: { home: Lang; helped: boolean },
): Promise<TurnBody | { error: TurnError }> {
  const form = new FormData()
  form.set('gameId', gameId)
  form.set('turnKey', crypto.randomUUID())
  form.set('home', home)
  form.set('helped', String(helped))
  if ('clip' in speech) {
    form.set('clip', speech.clip, 'clip')
    form.set('clipMs', String(Math.round(speech.clipMs)))
  } else {
    form.set('phraseId', speech.phraseId)
  }

  const send = async () => {
    const response = await call('/api/turn', { method: 'POST', body: form })
    return response.status >= 500 && response.status !== 503 ? ({ error: 'slow' } as const) : response.json()
  }
  try {
    // The reply may be what got lost, so the second try carries the same key and cannot count twice.
    return await send().catch(send)
  } catch {
    return { error: 'slow' }
  }
}
