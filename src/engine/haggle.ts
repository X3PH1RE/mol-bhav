import { STALLS } from './stalls'
import type { HaggleState, LineId, Move, Stall } from './types'

const SECRET_DISCOUNT = 10
const DISCOUNTS_WITH_SECRET = [15, 5, 5]
const DISCOUNTS_WITHOUT = [5]
/** Until the secret is out, the seller holds this much above their real lowest price. */
const GUARD = 15
const RUDE_COST = 5
const RUDE_LIMIT = 10
const MAX_TURNS = 6

type Result = { state: HaggleState; line: LineId }

export const startHaggle = (stall: Stall, ask = stall.ask): HaggleState => ({
  stall: stall.id,
  ask,
  price: ask,
  turns: 0,
  counters: 0,
  secretFound: false,
  mood: 'firm',
  status: 'open',
})

const lowestNow = (s: HaggleState) => STALLS[s.stall].floor + (s.secretFound ? 0 : GUARD)
const roundTo5 = (n: number) => Math.round(n / 5) * 5

const deal = (s: HaggleState, paid: number): Result => ({
  state: { ...s, status: 'deal', price: paid, paid, mood: 'laugh' },
  line: 'deal',
})

const lowerTo = (s: HaggleState, price: number, line: LineId): Result =>
  price < s.price ? { state: { ...s, price, mood: 'warm' }, line } : { state: { ...s, mood: 'firm' }, line: 'refuse' }

function respond(s: HaggleState, move: Move): Result {
  if (move.kind === STALLS[s.stall].secretVia && !s.secretFound) {
    const price = s.price - SECRET_DISCOUNT
    return { state: { ...s, price, secretFound: true, counters: 0, mood: 'warm' }, line: 'secret' }
  }
  switch (move.kind) {
    case 'accept':
      return deal(s, s.price)
    case 'offer': {
      const amount = move.amount ?? 0
      if (amount >= lowestNow(s)) return deal(s, Math.min(amount, s.price))
      return lowerTo(s, Math.max(lowestNow(s), roundTo5((s.price + amount) / 2)), 'halfway')
    }
    case 'counter': {
      const discount = (s.secretFound ? DISCOUNTS_WITH_SECRET : DISCOUNTS_WITHOUT)[s.counters] ?? 0
      return lowerTo({ ...s, counters: s.counters + 1 }, Math.max(lowestNow(s), s.price - discount), 'lower')
    }
    case 'rude': {
      const price = Math.min(s.ask + RUDE_LIMIT, s.price + RUDE_COST)
      return { state: { ...s, price, mood: 'annoyed' }, line: 'rude' }
    }
    default:
      return { state: { ...s, mood: 'warm' }, line: 'small_talk' }
  }
}

/** The only place a price changes. */
export function applyMove(s: HaggleState, move: Move): Result {
  if (s.status === 'deal' || s.status === 'left') return { state: s, line: s.status === 'deal' ? 'deal' : 'refuse' }
  if (move.kind === 'unclear') return { state: s, line: 'again' }

  const turns = s.turns + 1
  if (s.status === 'final') {
    if (move.kind === 'accept') return deal({ ...s, turns }, s.price)
    if (move.kind === 'offer' && (move.amount ?? 0) >= lowestNow(s)) {
      return deal({ ...s, turns }, Math.min(move.amount!, s.price))
    }
    return { state: { ...s, turns, status: 'left', mood: 'firm' }, line: 'refuse' }
  }

  const result = respond({ ...s, turns }, move)
  if (turns >= MAX_TURNS && result.state.status === 'open') {
    return { state: { ...result.state, status: 'final' }, line: 'final' }
  }
  return result
}
