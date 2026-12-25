import { applyMove } from './haggle'
import { applyRival } from './rival'
import type { GameState, Move, SpokenLine } from './types'

/** One move at whichever stall the game is at. */
export const play = (state: GameState, move: Move): { state: GameState; line: SpokenLine } =>
  state.stall === 'evening' ? applyRival(state, move) : applyMove(state, move)
