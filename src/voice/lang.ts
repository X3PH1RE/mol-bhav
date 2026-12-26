export const LANGS = ['hi', 'en', 'kn', 'ta', 'te', 'ml', 'bn', 'mr', 'gu', 'pa', 'od'] as const
export type Lang = (typeof LANGS)[number]

export const isLang = (value: unknown): value is Lang => LANGS.includes(value as Lang)

/** The code browsers and screen readers know a language by. Sarvam has its own for Odia. */
export const htmlLang = (lang: Lang) => (lang === 'od' ? 'or' : lang)
