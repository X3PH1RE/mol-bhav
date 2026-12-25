import type { Lang } from './lang'

/** Each language's name and greeting, in its own script. */
export const NAMES: Record<Lang, { name: string; hello: string }> = {
  hi: { name: 'हिन्दी', hello: 'नमस्ते!' },
  en: { name: 'English', hello: 'Hello!' },
  kn: { name: 'ಕನ್ನಡ', hello: 'ನಮಸ್ಕಾರ!' },
  ta: { name: 'தமிழ்', hello: 'வணக்கம்!' },
  te: { name: 'తెలుగు', hello: 'నమస్కారం!' },
  ml: { name: 'മലയാളം', hello: 'നമസ്കാരം!' },
  bn: { name: 'বাংলা', hello: 'নমস্কার!' },
  mr: { name: 'मराठी', hello: 'नमस्कार!' },
  gu: { name: 'ગુજરાતી', hello: 'નમસ્તે!' },
  pa: { name: 'ਪੰਜਾਬੀ', hello: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ!' },
  od: { name: 'ଓଡ଼ିଆ', hello: 'ନମସ୍କାର!' },
}

const inEnglish = new Intl.DisplayNames(['en'], { type: 'language' })
/** The language's name in English. Odia's standard code is `or`. */
export const englishName = (lang: Lang) => inEnglish.of(lang === 'od' ? 'or' : lang)!
