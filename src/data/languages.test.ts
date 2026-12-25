import { expect, test } from 'vitest'
import { DEFAULT_PAIR, pairCookie, readPair } from './languages'

test('the chosen pair survives being saved and read', () => {
  const value = pairCookie({ home: 'hi', learn: 'kn' }).match(/^pair=([^;]+)/)![1]
  expect(value).toBe('hi.kn')
  expect(readPair(value)).toEqual({ home: 'hi', learn: 'kn' })
})
test.each([undefined, '', 'kn.kn', 'xx.kn', 'hi', '__proto__.kn'])(
  'a missing or broken cookie (%s) gives the default',
  (c) => expect(readPair(c)).toEqual(DEFAULT_PAIR),
)
