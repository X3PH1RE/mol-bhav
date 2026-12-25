import 'server-only'
import { cache } from 'react'
import { isCode } from '@/app/api/challenge/challenge'
import type { Challenge } from './challenge'
import { games } from './server'

/** Null for a code that is wrong or has been deleted, or if it cannot be looked up, so a shared link always opens. */
export const findChallenge = cache(async (code: unknown): Promise<Challenge | null> => {
  if (!isCode(code)) return null
  try {
    return await games().readChallenge(code)
  } catch (error) {
    console.error(error)
    return null
  }
})
