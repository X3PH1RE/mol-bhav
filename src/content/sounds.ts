import Sanscript from '@indic-transliteration/sanscript'
import type { Lang } from '@/voice/lang'

const SCRIPTS: Record<Exclude<Lang, 'en'>, string> = {
  hi: 'devanagari',
  mr: 'devanagari',
  kn: 'kannada',
  ta: 'tamil',
  te: 'telugu',
  ml: 'malayalam',
  bn: 'bengali',
  gu: 'gujarati',
  pa: 'gurmukhi',
  od: 'oriya',
}

const NUKTA = '\u093c'
const VIRAMA = '\u094d'
/** These languages tell a short e and o from a long one. */
const SHORT_E_AND_O: Lang[] = ['kn', 'ta', 'te', 'ml']
const TO_LONG: Record<string, string> = { ऎ: 'ए', ऒ: 'ओ', '\u0946': '\u0947', '\u094a': '\u094b' }
/** Readers of these drop the last vowel without being told, so a mark for it would only puzzle them. */
const DROPS_LAST_VOWEL: Lang[] = ['hi', 'mr', 'gu', 'pa', 'bn']
/** The o in "tomorrow". Bengali and Odia already say it where no vowel is written. */
const OPEN_O: Partial<Record<Lang, string>> = { kn: 'ा', ta: 'ा', te: 'ा', ml: 'ा', pa: 'ौ', bn: '', od: '' }

/** These usually write a nasal before a consonant as a dot. */
const NASAL_DOT: Lang[] = ['hi', 'mr', 'gu', 'pa', 'kn', 'te']

/** The dotted letters each script has. The rest fall back to the plain letter. A dotted ळ is the Tamil zh. */
const KEEPS_DOTS: Partial<Record<Lang, RegExp>> = {
  hi: /[कखगजडढफ]/,
  pa: /[जडफ]/,
  bn: /[डढ]/,
  od: /[डढ]/,
  ta: /ळ/,
  ml: /ळ/,
}

const CHILLU: Record<string, string> = { ന: 'ൻ', ര: 'ർ', ല: 'ൽ', ള: 'ൾ', ണ: 'ൺ' }

/** Changes to the Devanagari that only one script needs. */
const PREPARE: Partial<Record<Lang, (text: string) => string>> = {
  // A single hard letter between vowels is read as a soft one, so "oota" would become "ooda".
  ta: (text) => text.replace(/(?<=[\p{L}\u093e-\u094c])[कचटतप](?!्)/gu, '$&्$&'),
  // The sign for ai is read as oi.
  bn: (text) => text.replace(/ै/g, 'ाइ').replace(/ळ/g, 'ल'),
  od: (text) => text.replace(/ै/g, 'ाइ'),
}

/** What is left to fix after converting letter by letter. */
const FINISH: Partial<Record<Lang, (text: string) => string>> = {
  // Superscripts mark sounds Tamil has no letters for. The dental n is only for the start of a word and before t.
  ta: (text) =>
    text
      .replace(/[\u00b2\u00b3\u2074]/g, '')
      .replace(/ஶ/g, 'ஷ')
      .replace(/(?<=[\p{L}\p{M}])ந(?!்த)/gu, 'ன'),
  ml: (text) =>
    text
      .replace(/മ്(?![\p{L}\p{M}])/gu, 'ം')
      .replace(/([നരലളണ])്(?![\p{L}\p{M}])/gu, (_, letter) => CHILLU[letter])
      .replace(/([രലള])്(?!\1|[യവ])/g, (_, letter) => CHILLU[letter]),
  gu: (text) => text.replace(/ॉ/g, 'ૉ'),
  // ya has its own letter, except when it is joined under another.
  bn: (text) => text.replace(/(?<![\p{L}\p{M}])য(?!়)/gu, 'ইয়').replace(/(?<!্)য(?!়)/g, 'য়'),
  od: (text) => text.replace(/ଯ(?!଼)/g, 'ୟ'),
  // A doubled letter takes an addak, and few others are joined. After a short vowel the nasal is a tippi.
  pa: (text) =>
    text
      .replace(/(\p{L})੍\1/gu, 'ੱ$1')
      .replace(/੍(?![ਰਹਵ])/g, '')
      .replace(/(?<=[ਕ-ਹ਼ਿੁੂ])ਂ/g, 'ੰ'),
}

/** Writes out how a phrase sounds in letters the reader knows. */
export function soundsLike(sound: { devanagari: string; latin: string }, to: Lang): string {
  if (to === 'en') return sound.latin

  let text = sound.devanagari
    .normalize('NFD')
    .replace(new RegExp(`(.)${NUKTA}`, 'g'), (dotted, letter) => (KEEPS_DOTS[to]?.test(letter) ? dotted : letter))
  if (!SHORT_E_AND_O.includes(to)) text = text.replace(/[ऎऒ\u0946\u094a]/g, (sign) => TO_LONG[sign])
  if (to !== 'pa')
    text = text.replace(new RegExp(`(\\p{L})${VIRAMA}\\1${VIRAMA}(?![\\p{L}\\p{M}])`, 'gu'), `$1${VIRAMA}`)
  if (DROPS_LAST_VOWEL.includes(to)) text = text.replace(new RegExp(`${VIRAMA}(?![\\p{L}\\p{M}])`, 'gu'), '')
  if (NASAL_DOT.includes(to)) {
    text = text.replace(/ङ्(?=[क-घ])|ञ्(?=[च-झ])|ण्(?=[ट-ढ])|न्(?=[त-ध])|म्(?=[प-भ])/g, 'ं')
  }
  text = PREPARE[to]?.(text) ?? text
  text = text.replace(/ॉ/g, OPEN_O[to] ?? 'ॉ')
  const converted = SCRIPTS[to] === 'devanagari' ? text : Sanscript.t(text.normalize('NFC'), 'devanagari', SCRIPTS[to])
  return (FINISH[to]?.(converted) ?? converted).normalize('NFC')
}
