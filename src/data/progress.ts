import { usualPrice } from '@/engine/stalls'
import type { BuyPlace } from '@/engine/types'

export type StickerId = 'first_bargain' | 'solo' | 'stall' | 'rival'
type Deal = { asked: number; paid: number; helped: boolean }

/** Today's deals in one language, and the stickers the player has ever earned in it. */
export type Day = {
  morning: Deal | null
  noon: Deal | null
  /** What a customer paid the player, so more is better. */
  afternoon: Deal | null
  evening: Deal | null
  stickers: StickerId[]
}

/** Measured from the usual price. Otherwise overpaying first, which raises the next price, would look like saving. */
export function saved(day: Day) {
  const at = (place: BuyPlace) => Math.max(0, usualPrice(place) - (day[place]?.paid ?? Infinity))
  return at('morning') + at('noon') + at('evening')
}

export function verdict({ morning, noon, afternoon, evening }: Day) {
  if (!morning && !noon) return afternoon || evening ? 'half_day' : 'empty'
  if (!morning || !noon) return 'half_day'
  if (noon.paid === morning.paid) return 'level'
  return noon.paid < morning.paid ? 'solo_better' : 'aunty_better'
}
