import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { PAIR_COOKIE, readPair } from '@/data/languages'
import { Signup } from '@/screens/Signup'

export const metadata: Metadata = { title: 'Save your progress | Mol Bhav' }

export default async function Page({ searchParams }: PageProps<'/signup'>) {
  const { problem } = await searchParams
  const pair = readPair((await cookies()).get(PAIR_COOKIE)?.value)
  return <Signup pair={pair} fromGoogle={problem === 'google'} />
}
