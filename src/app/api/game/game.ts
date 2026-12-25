import type { GameStore } from '@/data/games'
import { openingAsk } from '@/engine/gossip'
import { startHaggle } from '@/engine/haggle'
import { STALLS } from '@/engine/stalls'
import type { StallId } from '@/engine/types'
import type { Lang } from '@/voice/lang'

/** Opens a stall. If the player overpaid at the first one today, the second seller already knows. */
export async function openGame(store: GameStore, user: string, game: { stall: StallId; home: Lang; learn: Lang }) {
  const stall = STALLS[game.stall]
  const paidBefore = game.stall === 'noon' ? await store.paidToday(user, 'morning') : null
  const state = startHaggle(stall, openingAsk(stall, paidBefore ?? 0))
  const { id } = await store.create(user, { ...game, state })
  return { gameId: id, state, line: state.ask > stall.ask ? ('gossip' as const) : ('open' as const) }
}
