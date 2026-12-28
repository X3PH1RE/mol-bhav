import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { pack } from '@/content'
import { PAIR_COOKIE, readPair } from '@/data/languages'
import { Languages } from '@/screens/Languages'
import { LANGS } from '@/voice/lang'

export const metadata: Metadata = { title: 'Languages | Mol Bhav' }

export default async function Page() {
  const saved = (await cookies()).get(PAIR_COOKIE)?.value
  return (
    <Languages
      drafts={LANGS.filter((lang) => !pack(lang).checked)}
      current={readPair(saved)}
      returning={Boolean(saved)}
    />
  )
}
