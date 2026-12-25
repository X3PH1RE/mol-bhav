import { sellerLine, withPrice } from '@/content'
import type { HomePack, LearnPack } from '@/content/types'
import { openingAsk } from '@/engine/gossip'
import { applyMove, startHaggle } from '@/engine/haggle'
import { STALLS } from '@/engine/stalls'
import type { HaggleState, LineId, Move, StallId } from '@/engine/types'
import type { Lang } from './lang'

/** The opening line is `gossip` when the last seller has told this one that the player overpaid. */
type Clip = LineId | 'gossip'

const template = (pack: LearnPack, stall: StallId, clip: Clip) =>
  clip === 'gossip' ? pack.gossip : pack.seller[stall][clip]

export function sellerClip(pack: LearnPack, stall: StallId, clip: Clip, price: number) {
  const named = template(pack, stall, clip).includes('{price}')
  return `/audio/${pack.lang}/${stall}/${clip}${named ? `-${price}` : ''}.mp3`
}

export const auntyClip = (home: Lang, line: keyof HomePack['aunty']) => `/audio/${home}/aunty/${line}.mp3`
export const phraseClip = (learn: Lang, phraseId: string) => `/audio/${learn}/phrases/${phraseId}.mp3`

const OFFERS = Array.from({ length: 20 }, (_, i) => (i + 1) * 5)
const MOVES: Move[] = [
  ...(['warmth', 'probe', 'counter', 'accept', 'rude', 'offtopic', 'unclear'] as const).map((kind) => ({ kind })),
  ...OFFERS.map((amount) => ({ kind: 'offer' as const, amount })),
]

/** Plays every possible round, so a seller is never left without a recording. Clip path to spoken text. */
export function sellerRecordings(pack: LearnPack): Record<string, string> {
  const clips: Record<string, string> = {}
  const seen = new Set<string>()

  for (const stall of Object.values(STALLS)) {
    const add = (line: LineId, price: number) => {
      clips[sellerClip(pack, stall.id, line, price)] = sellerLine(pack, stall.id, line, price)
    }
    const waiting: HaggleState[] = []
    for (const paidBefore of [0, Infinity]) {
      const start = startHaggle(stall, openingAsk(stall, paidBefore))
      waiting.push(start)
      if (paidBefore)
        clips[sellerClip(pack, stall.id, 'gossip', start.price)] = withPrice(pack, pack.gossip, start.price)
      else add('open', start.price)
    }
    add('nudge', stall.ask)

    while (waiting.length > 0) {
      const state = waiting.pop()!
      const key = JSON.stringify(state)
      if (seen.has(key)) continue
      seen.add(key)
      for (const move of MOVES) {
        const next = applyMove(state, move)
        add(next.line, next.state.price)
        if (next.state.status === 'open' || next.state.status === 'final') waiting.push(next.state)
      }
    }
  }
  return clips
}
