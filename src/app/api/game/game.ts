import type { Challenge } from '@/data/challenge'
import type { GameStore } from '@/data/games'
import { openingAsk } from '@/engine/gossip'
import { startHaggle } from '@/engine/haggle'
import { STALLS } from '@/engine/stalls'
import type { StallId } from '@/engine/types'
import type { Lang } from '@/voice/lang'

type NewGame = { stall: StallId; home: Lang; learn: Lang }

/** Opens a stall. If the player overpaid at the first one today, the second seller already knows. */
export async function openGame(store: GameStore, user: string, wanted: NewGame, challenge: Challenge | null = null) {
  // A friend's challenge is the same stall, in the same language, from the same price.
  const game = challenge ? { stall: challenge.stall, home: wanted.home, learn: challenge.lang } : wanted
  const stall = STALLS[game.stall]
  const paidBefore = game.stall === 'noon' && !challenge ? await store.paidToday(user, 'morning') : null
  const state = startHaggle(stall, challenge?.ask ?? openingAsk(stall, paidBefore ?? 0))
  const { id } = await store.create(user, { ...game, state })
  return { gameId: id, state, line: state.ask > stall.ask ? ('gossip' as const) : ('open' as const) }
}
