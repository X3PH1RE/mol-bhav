import { STALLS } from '@/engine/stalls'

export type StickerId = 'first_bargain' | 'solo'
type Bought = { asked: number; paid: number; helped: boolean }

/** What the player bought today in one language, and the stickers they have ever earned in it. */
export type Day = { morning: Bought | null; noon: Bought | null; stickers: StickerId[] }

/** Measured from the usual price. Otherwise overpaying first, which raises the next price, would look like saving. */
export function saved(day: Day) {
  const at = (stall: 'morning' | 'noon') => Math.max(0, STALLS[stall].ask - (day[stall]?.paid ?? STALLS[stall].ask))
  return at('morning') + at('noon')
}

export function verdict({ morning, noon }: Day) {
  if (!morning && !noon) return 'empty'
  if (!morning || !noon) return 'half_day'
  if (noon.paid === morning.paid) return 'level'
  return noon.paid < morning.paid ? 'solo_better' : 'aunty_better'
}
