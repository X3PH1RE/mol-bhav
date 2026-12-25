import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { PAIR_COOKIE, readPair } from '@/data/languages'
import { Share } from '@/screens/Share'

export const metadata: Metadata = { title: 'Show it off | Mol Bhav' }

export default async function Page() {
  return <Share pair={readPair((await cookies()).get(PAIR_COOKIE)?.value)} />
}
