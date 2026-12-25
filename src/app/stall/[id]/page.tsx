import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { PAIR_COOKIE, readPair } from '@/data/languages'
import { Stall } from '@/screens/Stall'

export const metadata: Metadata = { title: 'Tomatoes from Manju anna | Mol Bhav' }

// The only thing to wait for is the language cookie, so a placeholder would just flicker.
export const instant = false

export default async function Page({ params, searchParams }: PageProps<'/stall/[id]'>) {
  if ((await params).id !== 'morning') notFound()
  const { game } = await searchParams
  const pair = readPair((await cookies()).get(PAIR_COOKIE)?.value)
  return <Stall pair={pair} resumeId={typeof game === 'string' ? game : undefined} />
}
