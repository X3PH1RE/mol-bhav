/** The two stalls where the player haggles with the seller alone. */
export type StallId = 'morning' | 'noon'

/** What the player did, whatever words they used. */
export type MoveKind =
  | 'warmth'
  | 'probe'
  | 'counter'
  | 'offer'
  | 'accept'
  | 'rude'
  | 'offtopic'
  | 'unclear'
  /** Only when selling. */
  | 'praise'
  | 'hold'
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

/** The afternoon, when the player sells and a customer haggles with them. */
export type SellState = {
  stall: 'afternoon'
  /** What the player last asked for. */
  ask: number
  /** What the customer offers. */
  price: number
  /** The most she will pay. */
  limit: number
  secretFound: boolean
  praised: boolean
  /** Times in a row the player has refused to come down. */
  holds: number
  turns: number
  mood: Mood
  status: 'open' | 'deal' | 'left'
  /** What she paid the player. */
  paid?: number
}
/** Everything the customer says. */
export const SELL_LINES = ['open', 'secret', 'raise', 'refuse', 'sold', 'leave', 'again', 'nudge'] as const
export type SellLineId = (typeof SELL_LINES)[number]

/** Every stall where the player buys. */
export type BuyPlace = StallId | 'evening'
export type PlaceId = BuyPlace | 'afternoon'
export type GameState = HaggleState | RivalState | SellState
export type SpokenLine = LineId | LastKiloLine | SellLineId
