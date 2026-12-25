/** The two stalls where the player buys. */
export type StallId = 'morning' | 'noon'

/** What the player did, whatever words they used. */
export type MoveKind = 'warmth' | 'probe' | 'counter' | 'offer' | 'accept' | 'rude' | 'offtopic' | 'unclear'
export type Move = { kind: MoveKind; amount?: number }

export type Mood = 'firm' | 'warm' | 'laugh' | 'annoyed'

export type Stall = {
  id: StallId
  ask: number
  /** The least the seller will take once the player knows the secret. */
  floor: number
  /** The kind of remark that brings the secret out. */
  secretVia: MoveKind
}

export type HaggleState = {
  stall: StallId
  ask: number
  price: number
  turns: number
  /** Times the player has asked for less, counted again from zero once the secret is out. */
  counters: number
  secretFound: boolean
  mood: Mood
  status: 'open' | 'final' | 'deal' | 'left'
  paid?: number
}

export const LINE_IDS = [
  'open',
  'secret',
  'lower',
  'refuse',
  'halfway',
  'deal',
  'rude',
  'final',
  'again',
  'nudge',
  'small_talk',
] as const
export type LineId = (typeof LINE_IDS)[number]
