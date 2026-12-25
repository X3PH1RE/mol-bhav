import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { PAIR_COOKIE, readPair } from '@/data/languages'
import { Battery } from '@/screens/Battery'

export const metadata: Metadata = { title: "Aunty's battery | Mol Bhav" }

export default async function Page() {
  return <Battery pair={readPair((await cookies()).get(PAIR_COOKIE)?.value)} />
}
