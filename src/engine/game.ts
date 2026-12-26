import { applyMove } from './haggle'
import { applyRival } from './rival'
import { applySell } from './sell'
import type { GameState, Move, SpokenLine } from './types'

/** One move at whichever stall the game is at. */
export function play(state: GameState, move: Move): { state: GameState; line: SpokenLine } {
  if (state.stall === 'afternoon') return applySell(state, move)
  return state.stall === 'evening' ? applyRival(state, move) : applyMove(state, move)
}
