import { describe, expect, test } from 'vitest'
import { LAST_KILO_LINES, LINE_IDS, SELL_LINES, type LineId } from '@/engine/types'
import { LANGS, type Lang } from '@/voice/lang'
import { homePack, learnPack, pack, phrasesAt, sellerLine, soundGuide } from '.'
import { matchPhrase } from './match'

const SCRIPT: Record<Lang, string> = {
  hi: 'Devanagari',
  mr: 'Devanagari',
  en: 'Latin',
  kn: 'Kannada',
  ta: 'Tamil',
  te: 'Telugu',
  ml: 'Malayalam',
  bn: 'Bengali',
  gu: 'Gujarati',
  pa: 'Gurmukhi',
  od: 'Oriya',
}
const written = (lang: Lang) =>
  new RegExp(
    `^(?=.*\\p{Script=${SCRIPT[lang]}})[\\p{Script=${SCRIPT[lang]}}\\p{Script=Common}\\p{Script=Inherited}]+$`,
    'u',
  )

const CORE = ['ate', 'regular', 'less', 'too_much', 'fresh', 'tomorrow', 'ok_give']
const SELLING = ['cooking', 'very_fresh', 'not_less', 'take_it']
const AUNTY = [
  'hello',
  'mission',
  'ready',
  'ask_food',
  'ask_less',
  'take_it',
  'saved',
  'again',
  'be_nice',
  'nudge',
  'battery',
  'signup',
]
const PRICED: LineId[] = ['open', 'lower', 'halfway', 'rude', 'final']
const STALLS = ['morning', 'noon'] as const

const pairs = LANGS.flatMap((home) => LANGS.filter((learn) => learn !== home).map((learn) => ({ home, learn })))

describe.each(LANGS)('the %s pack', (lang) => {
  const it = pack(lang)
  const everyPhrase = [...it.phrases, ...it.selling]
  const kinds = (id: string) => everyPhrase.find((p) => p.id === id)?.kind

  test('has the same phrases as every other', () => {
    expect(it.lang).toBe(lang)
    const offers = [40, 45, 50, 55, 60, 65, 70].map((amount) => `offer_${amount}`)
    expect(it.phrases.map((p) => p.id).toSorted()).toEqual([...CORE, ...offers].toSorted())
    expect(CORE.map(kinds)).toEqual(['warmth', 'warmth', 'counter', 'counter', 'probe', 'probe', 'accept'])
    const prices = [35, 40, 45, 50, 55, 60].map((amount) => `sell_${amount}`)
    expect(it.selling.map((p) => p.id).toSorted()).toEqual([...SELLING, ...prices].toSorted())
    expect(SELLING.map(kinds)).toEqual(['warmth', 'praise', 'hold', 'accept'])
  })
  test('is only marked checked once a native speaker has read it', () => expect(it.checked).toBe(lang === 'kn'))
  test("is written in the language's own script", () => {
    const lines = [
      ...everyPhrase.map((p) => p.text),
      ...everyPhrase.filter((p) => p.kind !== 'offer').flatMap((p) => p.variants),
      ...Object.values(it.numbers),
      ...Object.values(it.seller).flatMap((lines) => Object.values(lines)),
      ...Object.values(it.lastKilo),
      ...Object.values(it.sell),
      ...Object.values(it.aunty),
      it.gossip,
      it.inOurLanguage,
    ]
    for (const line of lines) expect(line.replace('{price}', '')).toMatch(written(lang))
    for (const line of lines) expect(line).not.toMatch(/\d/)
  })
  test('has every line, and names a price only where the game gives one', () => {
    for (const stall of STALLS) {
      expect(Object.keys(it.seller[stall]).toSorted()).toEqual([...LINE_IDS].toSorted())
      for (const line of LINE_IDS) {
        expect(it.seller[stall][line].split('{price}').length - 1, `${stall} ${line}`).toBe(
          PRICED.includes(line) ? 1 : 0,
        )
      }
    }
    expect(it.gossip).toContain('{price}')
    expect(Object.keys(it.lastKilo).toSorted()).toEqual([...LAST_KILO_LINES].toSorted())
    const bids = LAST_KILO_LINES.filter((line) => it.lastKilo[line].includes('{price}'))
    expect(bids).toEqual(['open', 'rival_bids'])
    expect(Object.keys(it.sell).toSorted()).toEqual([...SELL_LINES].toSorted())
    const customerOffers = SELL_LINES.filter((line) => it.sell[line].includes('{price}'))
    expect(customerOffers).toEqual(['open', 'raise', 'refuse'])
    expect(Object.keys(it.aunty).toSorted()).toEqual(AUNTY.toSorted())
  })
  test('has a different word for every price', () => {
    const prices = Array.from({ length: 15 }, (_, i) => String(30 + i * 5))
    expect(Object.keys(it.numbers)).toEqual(prices)
    expect(new Set(Object.values(it.numbers)).size).toBe(prices.length)
    for (const price of prices) expect(sellerLine(it, 'morning', 'open', Number(price))).not.toMatch(/undefined|[{\d]/)
  })
  test('recognises its own phrases and variants', () => {
    for (const place of ['morning', 'afternoon'] as const) {
      const phrases = phrasesAt(it, place)
      for (const phrase of phrases) {
        for (const text of [phrase.text, ...phrase.variants]) {
          expect(matchPhrase(text, { phrases })?.id, text).toBe(phrase.id)
        }
      }
    }
  })
  test('never mistakes an offer for a different amount', () => {
    for (const phrase of everyPhrase.filter((p) => p.kind === 'offer')) {
      const phrases = it.phrases.includes(phrase) ? it.phrases : it.selling
      for (let i = 0; i < phrase.text.length; i++) {
        const slip = phrase.text.slice(0, i) + phrase.text.slice(i + 1)
        expect([phrase.amount, undefined], slip).toContain(matchPhrase(slip, { phrases })?.amount)
      }
    }
  })
  test('hears an offer written with digits', () => {
    for (const phrase of everyPhrase.filter((p) => p.kind === 'offer')) {
      expect(
        phrase.variants.some((text) => text.includes(String(phrase.amount))),
        phrase.id,
      ).toBe(true)
    }
  })
})

test('all 110 pairs of languages can be played', () => {
  expect(pairs).toHaveLength(110)
  for (const { home, learn } of pairs) {
    for (const phrase of [...learnPack(learn).phrases, ...learnPack(learn).selling]) {
      expect(homePack(home).meanings[phrase.id], `${home} ${phrase.id}`).toMatch(written(home))
      if (phrase.kind === 'offer') continue
      expect(soundGuide(phrase, home), `${learn} for ${home}`).toMatch(written(home))
    }
  }
})
test('nothing said in the language you know names the one you are learning', () => {
  expect(homePack('hi').seller.morning.nudge).toBe('हमारी भाषा में कहिए!')
  expect(homePack('hi').sell.nudge).toBe('हमारी भाषा में कहिए!')
  expect(homePack('hi').aunty.nudge).not.toMatch(/कन्नड़/)
  expect(learnPack('hi').seller.morning.nudge).toMatch(/हिंदी/)
})
