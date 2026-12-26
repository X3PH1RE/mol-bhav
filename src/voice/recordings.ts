import { spokenLine, type Line } from '@/content'
import type { HomePack, LearnPack } from '@/content/types'
import { openingAsk } from '@/engine/gossip'
import { play } from '@/engine/game'
import { startHaggle } from '@/engine/haggle'
import { startRival } from '@/engine/rival'
import { startSell } from '@/engine/sell'
import { STALLS } from '@/engine/stalls'
import type { GameState, LastKiloLine, LineId, Move, SellLineId, StallId } from '@/engine/types'
import type { Lang } from './lang'

type Clip = LineId | 'gossip'

const template = (pack: LearnPack, stall: StallId, clip: Clip) =>
  clip === 'gossip' ? pack.gossip : pack.seller[stall][clip]

export function sellerClip(pack: LearnPack, stall: StallId, clip: Clip, price: number) {
  const named = template(pack, stall, clip).includes('{price}')
  return `/audio/${pack.lang}/${stall}/${clip}${named ? `-${price}` : ''}.mp3`
}

/** The recording of what `spokenLine` returns. */
export function lineClip(pack: LearnPack, state: GameState, line: Line) {
  if (state.stall === 'afternoon') {
    const named = pack.sell[line as SellLineId].includes('{price}')
    return `/audio/${pack.lang}/afternoon/${line}${named ? `-${state.price}` : ''}.mp3`
  }
  if (state.stall !== 'evening') return sellerClip(pack, state.stall, line as Clip, state.price)
  if (!(line in pack.lastKilo)) return sellerClip(pack, 'morning', line as Clip, state.price)
  const named = pack.lastKilo[line as LastKiloLine].includes('{price}')
  return `/audio/${pack.lang}/evening/${line}${named ? `-${state.rivalBid}` : ''}.mp3`
}

export const auntyClip = (home: Lang, line: keyof HomePack['aunty']) => `/audio/${home}/aunty/${line}.mp3`
export const phraseClip = (learn: Lang, phraseId: string) => `/audio/${learn}/phrases/${phraseId}.mp3`

const OFFERS = Array.from({ length: 20 }, (_, i) => (i + 1) * 5)
const MOVES: Move[] = [
  ...(['warmth', 'probe', 'counter', 'accept', 'rude', 'offtopic', 'unclear', 'praise', 'hold'] as const).map(
    (kind) => ({ kind }),
  ),
  ...OFFERS.map((amount) => ({ kind: 'offer' as const, amount })),
]

/** Plays every possible round, so nobody is ever left without a recording. Clip path to spoken text. */
export function sellerRecordings(pack: LearnPack): Record<string, string> {
  const clips: Record<string, string> = {}
  const add = (state: GameState, line: Line) => {
    clips[lineClip(pack, state, line)] = spokenLine(pack, state, line)
  }

  const waiting: GameState[] = [startRival(), startSell()]
  add(startRival(), 'open')
  add(startSell(), 'open')
  add(startSell(), 'nudge')
  for (const stall of Object.values(STALLS)) {
    const start = startHaggle(stall)
    const warned = startHaggle(stall, openingAsk(stall, Infinity))
    waiting.push(start, warned)
    add(start, 'open')
    add(start, 'nudge')
    add(warned, 'gossip')
  }

  const seen = new Set<string>()
  while (waiting.length > 0) {
    const state = waiting.pop()!
    const key = JSON.stringify(state)
    if (seen.has(key)) continue
    seen.add(key)
    for (const move of MOVES) {
      const next = play(state, move)
      add(next.state, next.line)
      if (next.state.status === 'open' || next.state.status === 'final') waiting.push(next.state)
    }
  }
  return clips
}
