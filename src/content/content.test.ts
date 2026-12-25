import { describe, expect, test } from 'vitest'
import { learnPack, sellerLine } from '.'
import { matchPhrase } from './match'

const kn = learnPack('kn')

describe('matching speech to phrases', () => {
  test.each(['ಊಟ ಆಯ್ತಾ?', 'ಊಟ ಆಯ್ತಾ', 'ಊಟ ಆಯಿತಾ', ' ಊಟ  ಆಯ್ತಾ। '])('%s is warmth', (heard) =>
    expect(matchPhrase(heard, kn)?.kind).toBe('warmth'),
  )
  test('a small slip still matches', () => expect(matchPhrase('ಸ್ವಲ್ಪ ಕಮ್ಮಿ ಮಾಡ', kn)?.id).toBe('less'))
  test.each(['ನಾಳೆ ಮಳೆ ಬರುತ್ತೆ', 'थोड़ा कम कीजिए', '', '???'])('"%s" matches nothing', (heard) =>
    expect(matchPhrase(heard, kn)).toBeNull(),
  )
  test('an amount we have no phrase for is left to the judge', () => expect(matchPhrase('47ಕ್ಕೆ ಕೊಡಿ', kn)).toBeNull())
})

test('a line that names a price says the current one', () =>
  expect(sellerLine(kn, 'morning', 'lower', 55)).toBe('ಸರಿ ಸರಿ, ಐವತ್ತೈದು!'))
