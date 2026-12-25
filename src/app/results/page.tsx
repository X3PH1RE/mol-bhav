import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { PAIR_COOKIE, readPair } from '@/data/languages'
import { Results } from '@/screens/Results'

export const metadata: Metadata = { title: 'Your day at the market | Mol Bhav' }

export default async function Page() {
  return <Results pair={readPair((await cookies()).get(PAIR_COOKIE)?.value)} />
}
