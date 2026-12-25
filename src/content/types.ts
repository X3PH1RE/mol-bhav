import type { LastKiloLine, LineId, MoveKind, SellLineId, StallId } from '@/engine/types'
import type { Lang } from '@/voice/lang'

export type Phrase = {
  id: string
  text: string
  kind: MoveKind
  variants: string[]
  amount?: number
  /**
   * How it sounds, written out by hand. The spelling of a language often hides this: Hindi drops vowels it writes,
   * and Tamil uses one letter for both k and g. The Devanagari one is converted into every other Indian script.
   */
  sound?: { devanagari: string; latin: string }
}

type Spoken = {
  lang: Lang
  /** Prices in words, so they are spoken correctly. */
  numbers: Record<string, string>
  /** Opens the stall when the player overpaid at the last one. */
  gossip: string
  seller: Record<StallId, Record<LineId, string>>
  /** The rival says `rival_bids`. Manju says the rest. */
  lastKilo: Record<LastKiloLine, string>
  /** What the customer says while the player minds the stall. */
  sell: Record<SellLineId, string>
}

/** What the player is learning. */
export type LearnPack = Spoken & {
  /** Said when buying. */
  phrases: Phrase[]
  /** Said when selling. */
  selling: Phrase[]
}

/** The language the player already knows. `seller` holds the meanings of the seller's lines. */
export type HomePack = Spoken & { meanings: Record<string, string>; aunty: Record<string, string> }

/** Everything we have written in one language. It serves both the people learning it and the people who know it. */
export type Pack = LearnPack & {
  /** Turns true once a native speaker has read it. */
  checked: boolean
  aunty: Record<string, string>
  /** What the seller's nudge means, whichever language the player is learning. */
  inOurLanguage: string
}

/** How a pack is stored. Offers are built from the template, unless the language changes its numbers to fit. */
export type PackFile = Pack & { offer?: string; sellOffer: string }
