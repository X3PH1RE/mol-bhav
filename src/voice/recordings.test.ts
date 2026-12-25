import { describe, expect, test } from 'vitest'
import { homePack, learnPack } from '@/content'
import { applyMove, startHaggle } from '@/engine/haggle'
import { STALLS } from '@/engine/stalls'
import { auntyClip, phraseClip, sellerClip, sellerRecordings } from './recordings'

const kn = learnPack('kn')

describe('clip paths', () => {
  test('a line that names a price has one clip per price', () =>
    expect(sellerClip(kn, 'morning', 'lower', 55)).toBe('/audio/kn/morning/lower-55.mp3'))
  test('a line without a price has one clip', () =>
    expect(sellerClip(kn, 'morning', 'deal', 55)).toBe('/audio/kn/morning/deal.mp3'))
  test('aunty speaks the home language', () => expect(auntyClip('hi', 'saved')).toBe('/audio/hi/aunty/saved.mp3'))
  test('phrases can be heard', () => expect(phraseClip('kn', 'ate')).toBe('/audio/kn/phrases/ate.mp3'))
})

describe('seller recordings', () => {
  const recordings = sellerRecordings(kn)

  test('cover a whole round, including the opening', () => {
    let state = startHaggle(STALLS.morning)
    expect(recordings).toHaveProperty([sellerClip(kn, 'morning', 'open', state.price)])
    for (const kind of ['rude', 'counter', 'warmth', 'counter', 'counter', 'counter', 'accept'] as const) {
      const next = applyMove(state, { kind })
      state = next.state
      expect(recordings).toHaveProperty([sellerClip(kn, 'morning', next.line, state.price)])
    }
    expect(state.status).toBe('deal')
  })
  test('cover the higher opening price after overpaying', () => {
    expect(recordings['/audio/kn/noon/gossip-90.mp3']).toBe('ಮಂಜು ಅಣ್ಣ ಎಲ್ಲಾ ಹೇಳಿದ್ರು! ಕಿಲೋ ತೊಂಬತ್ತು!')
    expect(recordings).toHaveProperty(['/audio/kn/noon/rude-100.mp3'])
  })
  test('cover the lines the route picks itself', () => {
    expect(recordings).toHaveProperty(['/audio/kn/morning/again.mp3'])
    expect(recordings).toHaveProperty(['/audio/kn/noon/nudge.mp3'])
  })
  test('never read out a digit or an unfilled price', () => {
    for (const [clip, text] of Object.entries(recordings)) expect(text, clip).not.toMatch(/[\d{}]/)
  })
  test('stay affordable', () => {
    const characters = Object.values(recordings).join('').length + Object.values(homePack('hi').aunty).join('').length
    expect(characters).toBeLessThan(5000)
  })
})
