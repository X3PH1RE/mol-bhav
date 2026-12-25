import type { LineId, MoveKind, StallId } from '@/engine/types'
import type { Lang } from '@/voice/lang'

export type Phrase = {
  id: string
  text: string
  kind: MoveKind
  variants: string[]
  amount?: number
  /** Hand-written sound guides, used in place of script conversion. */
  sound?: Partial<Record<Lang, string>>
}

type Spoken = {
  lang: Lang
  /** Prices in words, so they are spoken correctly. */
  numbers: Record<string, string>
  /** Opens the stall when the player overpaid at the last one. */
  gossip: string
  seller: Record<StallId, Record<LineId, string>>
}

/** What the player is learning. `checked` turns true once a native speaker has read it. */
export type LearnPack = Spoken & { checked: boolean; phrases: Phrase[] }

/** The language the player already knows. `seller` holds the meanings of the seller's lines. */
export type HomePack = Spoken & { meanings: Record<string, string>; aunty: Record<string, string> }
