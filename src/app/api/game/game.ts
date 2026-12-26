import type { Challenge } from '@/data/challenge'
import type { GameStore } from '@/data/games'
import { openingAsk } from '@/engine/gossip'
import { startHaggle } from '@/engine/haggle'
import { startRival } from '@/engine/rival'
import { startSell } from '@/engine/sell'
import { STALLS } from '@/engine/stalls'
import type { GameState, PlaceId } from '@/engine/types'
import type { Lang } from '@/voice/lang'

const isGossip = (state: GameState) => state.stall === 'noon' && state.ask > STALLS.noon.ask

type NewGame = { stall: PlaceId; home: Lang; learn: Lang }

/** Opens a stall. If the player overpaid at the first one today, the second seller already knows. */
export async function openGame(store: GameStore, user: string, wanted: NewGame, challenge: Challenge | null = null) {
  // A friend's challenge is the same stall, in the same language, from the same price.
  const game = challenge ? { stall: challenge.stall, home: wanted.home, learn: challenge.lang } : wanted
  if (game.stall === 'afternoon' || game.stall === 'evening') {
    const state: GameState = game.stall === 'afternoon' ? startSell() : startRival()
    const { id } = await store.create(user, { ...game, state })
    return { gameId: id, state, line: 'open' as const }
  }
  const stall = STALLS[game.stall]
  const paidBefore = game.stall === 'noon' && !challenge ? await store.paidToday(user, 'morning') : null
  const state: GameState = startHaggle(stall, challenge?.ask ?? openingAsk(stall, paidBefore ?? 0))
  const { id } = await store.create(user, { ...game, state })
  return { gameId: id, state, line: isGossip(state) ? ('gossip' as const) : ('open' as const) }
}

/** A game the player left, with the last thing that was said. Null if it is not theirs. */
export async function resumeGame(store: GameStore, user: string, gameId: string) {
  const game = await store.read(user, gameId)
  return game && { gameId, ...game, line: game.line ?? (isGossip(game.state) ? 'gossip' : 'open') }
}
