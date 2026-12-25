import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { PAIR_COOKIE, readPair } from '@/data/languages'
import { Khata } from '@/screens/Khata'

export const metadata: Metadata = { title: 'Your khata | Mol Bhav' }

export default async function Page() {
  return <Khata pair={readPair((await cookies()).get(PAIR_COOKIE)?.value)} />
}
