import { profit } from '@/engine/sell'
import { usualPrice } from '@/engine/stalls'
import type { BuyPlace, PlaceId } from '@/engine/types'
import type { StickerId } from './progress'

type PhraseDay = { day: string; helped: boolean }

/** Everything a player has earned in one language. Days are dates in India, oldest first. */
export type Khata = {
  today: string
  /** Every day they came to the market, in any language. */
  days: string[]
  /** The last deal of each day at each stall. */
  deals: { day: string; stall: PlaceId; paid: number }[]
  /** The lowest prices ever paid, and the highest ever sold for. `solo` is the noon stall without help. */
  best: { morning: number | null; solo: number | null; afternoon: number | null }
  phrases: { id: string; days: PhraseDay[] }[]
  stickers: StickerId[]
}

const DAY_MS = 24 * 60 * 60 * 1000
const addDays = (day: string, count: number) => new Date(Date.parse(day) + count * DAY_MS).toISOString().slice(0, 10)

/** Known once it has been said without help on two different days. */
export function phraseStatus(days: PhraseDay[]): 'know' | 'practise' {
  return new Set(days.filter(({ helped }) => !helped).map(({ day }) => day)).size >= 2 ? 'know' : 'practise'
}

/** Days in a row up to today, or up to yesterday while today can still be played. */
export function streak(days: string[], today: string) {
  const played = new Set(days)
  let last = played.has(today) ? today : addDays(today, -1)
  let count = 0
  for (; played.has(last); last = addDays(last, -1)) count++
  return count
}

/** Seven days that begin with the current run, or end today once the run is longer than that. */
export function week(days: string[], today: string) {
  const played = new Set(days)
  const run = streak(days, today)
  const back = Math.min(6, played.has(today) ? run - 1 : run)
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - back)
    const name = new Date(day).toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' })
    return { day, name, played: played.has(day) }
  })
}

const below = (stall: BuyPlace, paid: number | null) => (paid === null ? 0 : Math.max(0, usualPrice(stall) - paid))

/** Rupees saved in all, and the amount written on each sticker that has one. */
export function totals({ deals, best }: Khata): { saved: number } & Record<Exclude<StickerId, 'rival'>, number> {
  const perDay = new Map<string, number>()
  for (const { day, stall, paid } of deals) {
    if (stall !== 'afternoon') perDay.set(day, (perDay.get(day) ?? 0) + below(stall, paid))
  }
  const amounts = [...perDay.values()]
  return {
    saved: amounts.reduce((sum, amount) => sum + amount, 0),
    first_bargain: Math.max(below('morning', best.morning), ...amounts),
    solo: below('noon', best.solo),
    stall: Math.max(0, profit(best.afternoon ?? 0)),
  }
}
