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

/** The same player learning another language, for a friend's challenge. They cannot already speak the one they learn. */
export function pairLearning({ home }: Pair, learn: Lang): Pair {
  const others = [home, DEFAULT_PAIR.home, 'en' as const].filter((lang) => lang !== learn && hasTranslations(lang))
  return { home: others[0] ?? DEFAULT_PAIR.home, learn }
}

const A_YEAR = 60 * 60 * 24 * 365
export const pairCookie = ({ home, learn }: Pair) =>
  `${PAIR_COOKIE}=${home}.${learn}; path=/; max-age=${A_YEAR}; samesite=lax`
