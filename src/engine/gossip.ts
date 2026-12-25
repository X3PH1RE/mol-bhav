import type { Stall } from './types'

const OVERPAID = 70
const RUMOUR = 10

/** Word travels: overpay at one stall and the next seller starts higher. */
export const openingAsk = (stall: Stall, paidBefore = 0) => stall.ask + (paidBefore >= OVERPAID ? RUMOUR : 0)
