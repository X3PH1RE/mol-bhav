import type { Move, RivalLineId, RivalState } from './types'

const FIRST_BID = 45
const STEP = 5
/** The rival never pays more than this, which is also the usual price. */
const LIMIT = 60
const FAVOURITE = 2
const MAX_TURNS = 4

/** What it takes to be next in line. A favourite only has to match her. */
const toBeat = (rivalBid: number, favour: number) => rivalBid + (favour >= FAVOURITE ? 0 : STEP)

export const isFavourite = (s: RivalState) => s.favour >= FAVOURITE
export const turnsLeft = (s: RivalState) => MAX_TURNS - s.turns

export const startRival = (): RivalState => ({
  stall: 'evening',
  ask: LIMIT,
  price: toBeat(FIRST_BID, 0),
  rivalBid: FIRST_BID,
  favour: 0,
  turns: 0,
  mood: 'firm',
  status: 'open',
})

/** One kilo, two customers. She outbids any offer up to her limit, unless the seller would rather sell to you. */
export function applyRival(s: RivalState, move: Move): { state: RivalState; line: RivalLineId } {
  if (s.status !== 'open') return { state: s, line: s.status === 'deal' ? 'yours' : 'theirs' }
  if (move.kind === 'unclear') return { state: s, line: 'again' }

  const turns = s.turns + 1
  const bid = move.kind === 'accept' ? s.price : move.kind === 'offer' ? (move.amount ?? 0) : 0
  const enough = isFavourite(s) ? s.rivalBid : LIMIT + STEP
  if (bid >= enough) {
    // Unless the seller chose you, she went up to her limit first.
    const rivalBid = isFavourite(s) ? s.rivalBid : LIMIT
    return {
      state: { ...s, turns, rivalBid, price: enough, paid: enough, status: 'deal', mood: 'laugh' },
      line: 'yours',
    }
  }

  const warmed = move.kind === 'warmth' && !isFavourite(s)
  const favour = move.kind === 'rude' ? 0 : s.favour + (warmed ? 1 : 0)
  const rivalBid = Math.min(LIMIT, Math.max(s.rivalBid, Math.ceil(bid / STEP) * STEP) + STEP)
  const mood = move.kind === 'rude' ? 'annoyed' : favour > 0 ? 'warm' : 'firm'
  const state: RivalState = { ...s, turns, favour, rivalBid, price: toBeat(rivalBid, favour), mood }
  if (turns >= MAX_TURNS) return { state: { ...state, status: 'left' }, line: 'theirs' }
  return { state, line: warmed ? 'warmed' : 'rival_bids' }
}
