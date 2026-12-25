import type { StallId } from '@/engine/types'
import type { Lang } from './lang'

type Cast = Record<StallId | 'phrases', string>

/** Who speaks which lines. Chosen from the catalogue; still to be confirmed by ear. */
export const SELLERS: Partial<Record<Lang, Cast>> = {
  kn: { morning: 'chetan_kn_conversation', noon: 'sahana_kn_customer', phrases: 'chaitra_kn_conversation' },
}
export const AUNTY: Partial<Record<Lang, string>> = { hi: 'sarika_hi_conversation' }

export function sellerVoice(lang: Lang, role: keyof Cast) {
  const voice = SELLERS[lang]?.[role]
  if (!voice) throw new Error(`No ${role} voice for ${lang} yet`)
  return voice
}

export function auntyVoice(lang: Lang) {
  const voice = AUNTY[lang]
  if (!voice) throw new Error(`No aunty voice for ${lang} yet`)
  return voice
}
