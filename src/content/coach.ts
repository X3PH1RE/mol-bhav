import { STALLS } from '@/engine/stalls'
import type { HaggleState } from '@/engine/types'
import type { Line } from '.'

type Advice = { aunty: string; phraseId: string }

function bestMove(s: HaggleState): Advice {
  if (s.status === 'deal') return { aunty: 'saved', phraseId: 'ok_give' }
  if (s.status === 'final') return { aunty: 'take_it', phraseId: 'ok_give' }
  if (!s.secretFound) return { aunty: s.mood === 'annoyed' ? 'be_nice' : 'ask_food', phraseId: 'ate' }
  // She knows his lowest price, and keeps the player asking until he gets there.
  if (s.price > STALLS.morning.floor) return { aunty: 'ask_less', phraseId: 'less' }
  return { aunty: 'take_it', phraseId: 'ok_give' }
}

/** What aunty whispers at the first stall, and the phrase she suggests. */
export function coach(s: HaggleState, lastLine?: Line): Advice {
  const advice = bestMove(s)
  return lastLine === 'nudge' || lastLine === 'again' ? { ...advice, aunty: lastLine } : advice
}

/** The phrases from the first stall, which the player keeps when aunty's battery dies. */
export const LEARNED = ['ate', 'less', 'ok_give']
/** One phrase aunty never got to explain. It is the one that brings Lakshmi akka's secret out. */
export const NEW_PHRASE = 'fresh'
export const POCKETS = {
  noon: [...LEARNED, NEW_PHRASE],
  /** The note Manju anna leaves when he goes for tea. */
  afternoon: ['cooking', 'very_fresh', 'not_less', 'take_it'],
  /** Manju anna would rather sell to someone who comes back. */
  evening: ['regular', 'ate', 'ok_give'],
}
