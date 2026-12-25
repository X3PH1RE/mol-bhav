import type { GameStore } from '@/data/games'
import { STALLS } from '@/engine/stalls'
import type { Lang } from '@/voice/lang'

/** Without 0, 1, i and o, which are easy to misread. 32 letters, so every byte maps evenly. */
const LETTERS = 'abcdefghjklmnpqrstuvwxyz23456789'
const CODE = /^[a-hj-np-z2-9]{8}$/

export const isCode = (value: unknown): value is string => typeof value === 'string' && CODE.test(value)

const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) => LETTERS[n % 32]).join('')

/** Turns the player's biggest saving of the day into a challenge, or null if nothing was saved. */
export async function shareBest(store: GameStore, user: string, learn: Lang) {
  const day = await store.readDay(user, learn)
  const saving = (stall: 'morning' | 'noon') => STALLS[stall].ask - (day[stall]?.paid ?? STALLS[stall].ask)
  const best = saving('morning') > saving('noon') ? 'morning' : 'noon'
  return saving(best) > 0 ? store.createChallenge(user, learn, best, newCode()) : null
}
