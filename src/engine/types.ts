/** The two stalls where the player haggles with the seller alone. */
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

/** The last kilo of the day, where another customer bids against the player. */
export type RivalState = {
  stall: 'evening'
  /** The usual price. */
  ask: number
  /** What the player has to say to be next in line. */
  price: number
  rivalBid: number
  /** Kind words the seller has warmed to. At two he would rather sell to the player. */
  favour: number
  turns: number
  mood: Mood
  /** `left` when the rival takes it. */
  status: 'open' | 'deal' | 'left'
  paid?: number
}
/** Lines only heard at the last kilo. */
export const LAST_KILO_LINES = ['open', 'rival_bids', 'warmed', 'yours', 'theirs'] as const
export type LastKiloLine = (typeof LAST_KILO_LINES)[number]
export type RivalLineId = LastKiloLine | 'again'

/** Every stall where the player buys. */
export type PlaceId = StallId | 'evening'
export type GameState = HaggleState | RivalState
export type SpokenLine = LineId | LastKiloLine
