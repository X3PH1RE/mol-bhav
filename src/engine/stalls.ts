import { startRival } from './rival'
import type { PlaceId, Stall, StallId } from './types'

export const STALLS: Record<StallId, Stall> = {
  // Manju anna wants to get home before the rain.
  morning: { id: 'morning', ask: 80, floor: 50, secretVia: 'warmth' },
  // Lakshmi akka's bananas will not last until tomorrow.
  noon: { id: 'noon', ask: 80, floor: 40, secretVia: 'probe' },
}

/** Savings are counted from here. */
export const usualPrice = (place: PlaceId) => (place === 'evening' ? startRival().ask : STALLS[place].ask)
