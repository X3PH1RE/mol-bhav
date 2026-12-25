import Sanscript from '@indic-transliteration/sanscript'
import type { Lang } from '@/voice/lang'

const SCRIPTS: Record<Lang, string> = {
  hi: 'devanagari',
  mr: 'devanagari',
  en: 'iast',
  kn: 'kannada',
  ta: 'tamil',
  te: 'telugu',
  ml: 'malayalam',
  bn: 'bengali',
  gu: 'gujarati',
  pa: 'gurmukhi',
  od: 'oriya',
}

/** Hindi and Marathi have no separate short e and o, so their readers would not know these signs. */
const SHORT_VOWELS: Record<string, string> = { ऎ: 'ए', ऒ: 'ओ', '\u0946': '\u0947', '\u094a': '\u094b' }

const PLAIN_LATIN: Record<string, string> = { ā: 'aa', ī: 'ee', ū: 'oo', ś: 'sh', ṣ: 'sh', c: 'ch' }

/** Writes `text` in letters the reader knows. */
export function pronounce(text: string, from: Lang, to: Lang): string {
  const out = Sanscript.t(text, SCRIPTS[from], SCRIPTS[to])
  if (to === 'en') {
    return out
      .normalize('NFC')
      .replace(/[āīūśṣc]/g, (letter) => PLAIN_LATIN[letter])
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
  }
  if (SCRIPTS[to] === 'devanagari') return out.replace(/[ऎऒ\u0946\u094a]/g, (sign) => SHORT_VOWELS[sign])
  return out
}
