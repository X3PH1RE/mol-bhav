import type { Move, SellLineId, SellState } from './types'

/** What the player's tomatoes cost them. Selling for less is a loss. */
export const COST = 35
const FIRST_ASK = 60
const FIRST_OFFER = 30
const LIMIT = 50
/** She has guests tonight, so she needs the tomatoes more than she lets on. */
const LIMIT_WITH_GUESTS = 55
const STEP = 5
const PRAISE = 10
const RUDE_COST = 10
const MAX_HOLDS = 3
const MAX_TURNS = 6

type Result = { state: SellState; line: SellLineId }

export const profit = (paid: number) => paid - COST
export const customerTurnsLeft = (s: SellState) => MAX_TURNS - s.turns

export const startSell = (): SellState => ({
  stall: 'afternoon',
  ask: FIRST_ASK,
  price: FIRST_OFFER,
  limit: LIMIT,
  secretFound: false,
  praised: false,
  holds: 0,
  turns: 0,
  mood: 'firm',
  status: 'open',
})

const sell = (s: SellState, paid: number): Result => ({
  state: { ...s, price: paid, paid, status: 'deal', mood: 'laugh' },
  line: 'sold',
})
const leave = (s: SellState): Result => ({ state: { ...s, status: 'left', mood: 'annoyed' }, line: 'leave' })

function raise(s: SellState, by: number): Result {
  const price = Math.min(s.limit, s.price + by)
  return price > s.price ? { state: { ...s, price, mood: 'warm' }, line: 'raise' } : { state: s, line: 'refuse' }
}

function hold(s: SellState): Result {
  const holds = s.holds + 1
  return holds >= MAX_HOLDS ? leave({ ...s, holds }) : raise({ ...s, holds }, STEP)
}

function respond(before: SellState, move: Move): Result {
  const s: SellState = { ...before, holds: 0, mood: 'firm' }
  switch (move.kind) {
    case 'accept':
      return sell(s, s.price)
    case 'offer': {
      const amount = move.amount ?? s.ask
      if (amount <= Math.min(s.limit, s.price + STEP)) return sell(s, Math.max(amount, s.price))
      // Repeating a price is not coming down.
      return amount < s.ask ? raise({ ...s, ask: amount }, STEP) : hold(before)
    }
    case 'hold':
      return hold(before)
    case 'praise':
      return raise({ ...s, praised: true }, s.praised ? 0 : PRAISE)
    case 'warmth':
      if (s.secretFound) return { state: { ...s, mood: 'warm' }, line: 'refuse' }
      return { state: { ...s, secretFound: true, limit: LIMIT_WITH_GUESTS, mood: 'warm' }, line: 'secret' }
    case 'rude':
      return { state: { ...s, price: Math.max(FIRST_OFFER, s.price - RUDE_COST), mood: 'annoyed' }, line: 'refuse' }
    default:
      return { state: s, line: 'refuse' }
  }
}

/** The player's turn behind the counter: here a higher price is the better one. */
export function applySell(s: SellState, move: Move): Result {
  if (s.status !== 'open') return { state: s, line: s.status === 'deal' ? 'sold' : 'leave' }
  if (move.kind === 'unclear') return { state: s, line: 'again' }

  const turns = s.turns + 1
  const result = respond({ ...s, turns }, move)
  return turns >= MAX_TURNS && result.state.status === 'open' ? leave(result.state) : result
}
