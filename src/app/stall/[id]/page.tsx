import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { PAIR_COOKIE, readPair } from '@/data/languages'
import { Stall } from '@/screens/Stall'

export const metadata: Metadata = { title: 'Haggling | Mol Bhav' }

export default async function Page({ params, searchParams }: PageProps<'/stall/[id]'>) {
  const { id } = await params
  if (id !== 'morning' && id !== 'noon') notFound()
  const { game } = await searchParams
  const pair = readPair((await cookies()).get(PAIR_COOKIE)?.value)
  return <Stall key={id} stall={id} pair={pair} resumeId={typeof game === 'string' ? game : undefined} />
}
