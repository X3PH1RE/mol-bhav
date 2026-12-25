import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { findChallenge } from '@/data/challenges'
import { PAIR_COOKIE, pairLearning, readPair } from '@/data/languages'
import { ChallengeInvite } from '@/screens/ChallengeInvite'
import { englishName } from '@/voice/names'

type Props = PageProps<'/c/[code]'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const challenge = await findChallenge((await params).code)
  if (!challenge) return { title: 'Mol Bhav' }
  return {
    title: `Can you beat ₹${challenge.paid}? | Mol Bhav`,
    description: `Haggle with the same seller, out loud, in ${englishName(challenge.lang)}. The lower price wins.`,
  }
}

export default async function Page({ params }: Props) {
  const challenge = await findChallenge((await params).code)
  const pair = readPair((await cookies()).get(PAIR_COOKIE)?.value)
  return <ChallengeInvite challenge={challenge} pair={challenge ? pairLearning(pair, challenge.lang) : pair} />
}
