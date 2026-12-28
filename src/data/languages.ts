import { isLang, type Lang } from '@/voice/lang'

export type Pair = { home: Lang; learn: Lang }

/** A cookie, so the server can draw the first screen in the right languages. */
export const PAIR_COOKIE = 'pair'
export const DEFAULT_PAIR: Pair = { home: 'hi', learn: 'kn' }

export function readPair(cookie: string | undefined): Pair {
  const [home, learn] = cookie?.split('.') ?? []
  return isLang(home) && isLang(learn) && home !== learn ? { home, learn } : DEFAULT_PAIR
}

/** The same player learning another language, for a friend's challenge. They cannot already speak the one they learn. */
export function pairLearning({ home }: Pair, learn: Lang): Pair {
  if (home !== learn) return { home, learn }
  return { home: learn === DEFAULT_PAIR.home ? 'en' : DEFAULT_PAIR.home, learn }
}

/** Picks a language on one side. Picking the one from the other side swaps them, as nobody learns what they speak. */
export function choose(pair: Pair, side: keyof Pair, lang: Lang): Pair {
  const other = side === 'home' ? 'learn' : 'home'
  return { ...pair, [other]: pair[other] === lang ? pair[side] : pair[other], [side]: lang }
}

/** For someone who has left, so the next visit starts from the welcome. */
export const NO_PAIR_COOKIE = `${PAIR_COOKIE}=; path=/; max-age=0`

const A_YEAR = 60 * 60 * 24 * 365
export const pairCookie = ({ home, learn }: Pair) =>
  `${PAIR_COOKIE}=${home}.${learn}; path=/; max-age=${A_YEAR}; samesite=lax`
