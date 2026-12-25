import type { LineId, StallId } from '@/engine/types'
import type { Lang } from '@/voice/lang'
import hi from './home/hi.json'
import kn from './learn/kn.json'
import { pronounce } from './pronounce'
import type { HomePack, LearnPack, Phrase } from './types'

const LEARN: Partial<Record<Lang, LearnPack>> = { kn: kn as LearnPack }
const HOME: Partial<Record<Lang, HomePack>> = { hi: hi as HomePack }

export function learnPack(lang: Lang): LearnPack {
  const pack = LEARN[lang]
  if (!pack) throw new Error(`No lessons for ${lang} yet`)
  return pack
}

export function homePack(lang: Lang): HomePack {
  const pack = HOME[lang]
  if (!pack) throw new Error(`No translations for ${lang} yet`)
  return pack
}

type Prices = Pick<LearnPack | HomePack, 'numbers'>

export const withPrice = (pack: Prices, text: string, price: number) =>
  text.replace('{price}', pack.numbers[price] ?? String(price))

export const sellerLine = (pack: LearnPack | HomePack, stall: StallId, line: LineId, price: number) =>
  withPrice(pack, pack.seller[stall][line], price)

export const soundGuide = (phrase: Phrase, from: Lang, to: Lang) =>
  phrase.sound?.[to] ?? pronounce(phrase.text, from, to)

export const hasLessons = (lang: unknown): lang is Lang => typeof lang === 'string' && Object.hasOwn(LEARN, lang)
export const hasTranslations = (lang: unknown): lang is Lang => typeof lang === 'string' && Object.hasOwn(HOME, lang)
