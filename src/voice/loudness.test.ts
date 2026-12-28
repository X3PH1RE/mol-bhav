import { expect, test } from 'vitest'
import { isSilent } from './loudness'

const tone = (level: number, length = 16_000) => Float32Array.from({ length }, (_, i) => level * Math.sin(i / 5))

test('a voice is heard, even a short or quiet one', () => {
  expect(isSilent(tone(0.3))).toBe(false)
  expect(isSilent(tone(0.05))).toBe(false)
  const short = new Float32Array(48_000)
  short.set(tone(0.2, 4_000), 20_000)
  expect(isSilent(short)).toBe(false)
})

test('nothing, room noise and a single click are silence', () => {
  expect(isSilent(new Float32Array(0))).toBe(true)
  expect(isSilent(new Float32Array(16_000))).toBe(true)
  expect(isSilent(tone(0.004))).toBe(true)
  const click = new Float32Array(16_000)
  click[8_000] = 1
  expect(isSilent(click)).toBe(true)
})
