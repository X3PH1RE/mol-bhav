import { describe, expect, test } from 'vitest'
import { LINE_IDS } from '@/engine/types'
import { homePack, learnPack, sellerLine, soundGuide } from '.'
import { matchPhrase } from './match'
import { pronounce } from './pronounce'

const kn = learnPack('kn')
const hi = homePack('hi')

describe('matching speech to phrases', () => {
  test.each(['ಊಟ ಆಯ್ತಾ?', 'ಊಟ ಆಯ್ತಾ', 'ಊಟ ಆಯಿತಾ', ' ಊಟ  ಆಯ್ತಾ। '])('%s is warmth', (heard) =>
    expect(matchPhrase(heard, kn)?.kind).toBe('warmth'),
  )
  test('a small slip still matches', () => expect(matchPhrase('ಸ್ವಲ್ಪ ಕಮ್ಮಿ ಮಾಡ', kn)?.id).toBe('less'))
  test.each(['ನಾಳೆ ಮಳೆ ಬರುತ್ತೆ', 'थोड़ा कम कीजिए', '', '???'])('"%s" matches nothing', (heard) =>
    expect(matchPhrase(heard, kn)).toBeNull(),
  )
  test('every phrase and variant matches itself', () => {
    for (const phrase of kn.phrases) {
      for (const text of [phrase.text, ...phrase.variants]) expect(matchPhrase(text, kn)?.id, text).toBe(phrase.id)
    }
  })
  test('an offer is never mistaken for a different amount', () => {
    for (const phrase of kn.phrases.filter((p) => p.kind === 'offer')) {
      for (let i = 0; i < phrase.text.length; i++) {
        const slip = phrase.text.slice(0, i) + phrase.text.slice(i + 1)
        expect([phrase.amount, undefined], slip).toContain(matchPhrase(slip, kn)?.amount)
      }
    }
  })
  test('an amount we have no phrase for is left to the judge', () => expect(matchPhrase('47ಕ್ಕೆ ಕೊಡಿ', kn)).toBeNull())
})

describe('sound guides', () => {
  test("are written in the reader's script", () => expect(pronounce('ಊಟ', 'kn', 'hi')).toBe('ऊट'))
  test('are in Latin letters for English readers', () => expect(pronounce('ಸರಿ', 'kn', 'en')).toMatch(/^[a-z]+$/i))
  test('prefer the hand-written guide', () => expect(soundGuide(kn.phrases[0], 'kn', 'hi')).toBe('ऊटा आय्ता?'))
  test('fall back to script conversion', () => {
    const offer = kn.phrases.find((p) => p.id === 'offer_45')!
    expect(soundGuide(offer, 'kn', 'hi')).toMatch(/^[ऀ-ॿ\s]+$/)
  })
})

describe('packs are complete', () => {
  test('every phrase has a meaning', () => {
    for (const phrase of kn.phrases) expect(hi.meanings[phrase.id], phrase.id).toBeTruthy()
  })
  test.each(['morning', 'noon'] as const)('every line at the %s stall exists in both languages', (stall) => {
    for (const line of LINE_IDS) {
      expect(kn.seller[stall][line], line).toMatch(/[ಀ-೿]/)
      expect(hi.seller[stall][line], line).toMatch(/[ऀ-ॿ]/)
      expect(hi.seller[stall][line].includes('{price}'), line).toBe(kn.seller[stall][line].includes('{price}'))
    }
  })
  test('every price a seller can say has a word', () => {
    for (let price = 40; price <= 100; price += 5) {
      expect(sellerLine(kn, 'morning', 'open', price)).not.toMatch(/undefined|\{|\d/)
      expect(sellerLine(hi, 'morning', 'open', price)).not.toMatch(/undefined|\{|\d/)
    }
  })
  test('a line that names a price says the current one', () =>
    expect(sellerLine(kn, 'morning', 'lower', 55)).toBe('ಸರಿ ಸರಿ, ಐವತ್ತೈದು!'))
})
