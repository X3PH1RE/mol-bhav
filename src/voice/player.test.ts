import { afterEach, beforeEach, expect, test, vi } from 'vitest'

const played: string[] = []

/** Phones refuse to play until a tap, so `allowed` stands in for one. */
let allowed = false
class FakeAudio {
  src = ''
  paused = true
  ended = false
  async play() {
    if (!allowed) throw new Error('NotAllowedError')
    this.paused = false
    played.push(this.src)
  }
  pause() {
    this.paused = true
  }
}

beforeEach(() => {
  vi.resetModules()
  vi.stubGlobal('Audio', FakeAudio)
  played.length = 0
  allowed = false
})
afterEach(() => vi.unstubAllGlobals())

test('the first tap plays silence, and later taps play nothing', async () => {
  const { unlockAudio } = await import('./player')
  allowed = true
  unlockAudio()
  unlockAudio()
  expect(played).toEqual([expect.stringMatching(/^data:audio\/wav/)])
})

test('a first tap while the seller is talking does not cut them off', async () => {
  const { play, unlockAudio } = await import('./player')
  allowed = true
  void play('seller.mp3')
  unlockAudio()
  expect(played).toEqual(['seller.mp3'])
})

test('a tap that the phone refused is tried again', async () => {
  const { unlockAudio } = await import('./player')
  unlockAudio()
  await Promise.resolve()
  await Promise.resolve()
  allowed = true
  unlockAudio()
  expect(played).toHaveLength(1)
})
