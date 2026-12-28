import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { PAIR_COOKIE, readPair } from '@/data/languages'
import { Call } from '@/screens/Call'

export const metadata: Metadata = { title: 'Aunty is calling | Mol Bhav' }

export default async function Page() {
  return <Call pair={readPair((await cookies()).get(PAIR_COOKIE)?.value)} />
}
