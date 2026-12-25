import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { PAIR_COOKIE, readPair } from '@/data/languages'
import { Market } from '@/screens/Market'

export const metadata: Metadata = { title: 'The market | Mol Bhav' }

// The only thing to wait for is the language cookie, so a placeholder would just flicker.
export const instant = false

export default async function Page() {
  return <Market pair={readPair((await cookies()).get(PAIR_COOKIE)?.value)} />
}
