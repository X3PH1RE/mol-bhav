import { describe, expect, test } from 'vitest'
import { choose, DEFAULT_PAIR, pairCookie, pairLearning, readPair } from './languages'

test('the chosen pair survives being saved and read', () => {
  const value = pairCookie({ home: 'hi', learn: 'kn' }).match(/^pair=([^;]+)/)![1]
  expect(value).toBe('hi.kn')
  expect(readPair(value)).toEqual({ home: 'hi', learn: 'kn' })
})
test.each([undefined, '', 'kn.kn', 'xx.kn', 'hi', '__proto__.kn'])(
  'a missing or broken cookie (%s) gives the default',
  (c) => expect(readPair(c)).toEqual(DEFAULT_PAIR),
)

test("a friend's challenge changes what is learned, not what is known", () => {
  expect(pairLearning({ home: 'hi', learn: 'ta' }, 'kn')).toEqual({ home: 'hi', learn: 'kn' })
})
test('someone who speaks the language of the challenge gets another one to start from', () => {
  expect(pairLearning({ home: 'kn', learn: 'hi' }, 'kn')).toEqual({ home: 'hi', learn: 'kn' })
})

describe('choosing languages', () => {
  test('changes the side that was tapped', () => {
    expect(choose({ home: 'hi', learn: 'kn' }, 'home', 'ta')).toEqual({ home: 'ta', learn: 'kn' })
    expect(choose({ home: 'hi', learn: 'kn' }, 'learn', 'ta')).toEqual({ home: 'hi', learn: 'ta' })
  })
  test('swaps them when the same one is picked on both sides', () => {
    expect(choose({ home: 'hi', learn: 'kn' }, 'home', 'kn')).toEqual({ home: 'kn', learn: 'hi' })
    expect(choose({ home: 'hi', learn: 'kn' }, 'learn', 'hi')).toEqual({ home: 'kn', learn: 'hi' })
  })
})
