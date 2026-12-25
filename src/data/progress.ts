import { usualPrice } from '@/engine/stalls'
import type { PlaceId } from '@/engine/types'

export type StickerId = 'first_bargain' | 'solo' | 'rival'
type Bought = { asked: number; paid: number; helped: boolean }

/** What the player bought today in one language, and the stickers they have ever earned in it. */
export type Day = { morning: Bought | null; noon: Bought | null; evening: Bought | null; stickers: StickerId[] }

/** Measured from the usual price. Otherwise overpaying first, which raises the next price, would look like saving. */
export function saved(day: Day) {
  const at = (place: PlaceId) => Math.max(0, usualPrice(place) - (day[place]?.paid ?? Infinity))
  return at('morning') + at('noon') + at('evening')
}

export function verdict({ morning, noon, evening }: Day) {
  if (!morning && !noon) return evening ? 'half_day' : 'empty'
  if (!morning || !noon) return 'half_day'
  if (noon.paid === morning.paid) return 'level'
  return noon.paid < morning.paid ? 'solo_better' : 'aunty_better'
}
