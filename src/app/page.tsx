import { pack } from '@/content'
import { Languages } from '@/screens/Languages'
import { LANGS } from '@/voice/lang'

export default function Page() {
  return <Languages drafts={LANGS.filter((lang) => !pack(lang).checked)} />
}
