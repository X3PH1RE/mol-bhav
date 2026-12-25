import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { findChallenge } from '@/data/challenges'
import { PAIR_COOKIE, pairLearning, readPair } from '@/data/languages'
import { Stall } from '@/screens/Stall'

export const metadata: Metadata = { title: 'Haggling | Mol Bhav' }

export default async function Page({ params, searchParams }: PageProps<'/stall/[id]'>) {
  const { id } = await params
  if (id !== 'morning' && id !== 'noon' && id !== 'afternoon' && id !== 'evening') notFound()
  const { game, c } = await searchParams
  const found = c ? await findChallenge(c) : null
  const challenge = found?.stall === id ? found : undefined
  const pair = readPair((await cookies()).get(PAIR_COOKIE)?.value)
  return (
    <Stall
      key={id}
      stall={id}
      pair={challenge ? pairLearning(pair, challenge.lang) : pair}
      resumeId={typeof game === 'string' ? game : undefined}
      challenge={challenge}
    />
  )
}
