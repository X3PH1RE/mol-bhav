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

test('a clip cut off as it starts does not leave the next one waiting forever', async () => {
  const made: { onended?: () => void }[] = []
  let cutOff = () => {}
  vi.stubGlobal(
    'Audio',
    class extends FakeAudio {
      onended?: () => void
      constructor() {
        super()
        made.push(this)
      }
      play() {
        if (this.src !== 'aunty.mp3') return Promise.resolve()
        // Browsers report a cut-off clip a moment later, when the next one has already begun.
        return new Promise<void>((_, reject) => (cutOff = () => reject(new Error('AbortError'))))
      }
    },
  )
  const { play } = await import('./player')
  void play('aunty.mp3')
  let over = false
  const next = play('phrase.mp3').then(() => (over = true))
  cutOff()
  await new Promise((resolve) => setTimeout(resolve))
  expect(over).toBe(false)
  expect(made[0].onended).toBeTypeOf('function')
  made[0].onended!()
  await next
})
