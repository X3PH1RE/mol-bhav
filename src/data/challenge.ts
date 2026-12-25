import type { StallId } from '@/engine/types'
import type { Lang } from '@/voice/lang'

/** A deal that friends can try to beat. `ask` is the price the seller opened with. */
export type Challenge = { code: string; stall: StallId; lang: Lang; ask: number; paid: number }
