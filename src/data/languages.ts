import { hasLessons, hasTranslations } from '@/content'
import type { Lang } from '@/voice/lang'

export type Pair = { home: Lang; learn: Lang }

/** A cookie, so the server can draw the first screen in the right languages. */
export const PAIR_COOKIE = 'pair'
export const DEFAULT_PAIR: Pair = { home: 'hi', learn: 'kn' }

export function readPair(cookie: string | undefined): Pair {
  const [home, learn] = cookie?.split('.') ?? []
  return hasTranslations(home) && hasLessons(learn) && home !== learn ? { home, learn } : DEFAULT_PAIR
}

const A_YEAR = 60 * 60 * 24 * 365
export const pairCookie = ({ home, learn }: Pair) =>
  `${PAIR_COOKIE}=${home}.${learn}; path=/; max-age=${A_YEAR}; samesite=lax`
