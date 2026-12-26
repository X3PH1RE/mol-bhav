import { describe, expect, test } from 'vitest'
import { homePack, learnPack } from '@/content'
import { applyMove, startHaggle } from '@/engine/haggle'
import { startRival } from '@/engine/rival'
import { startSell } from '@/engine/sell'
import { STALLS } from '@/engine/stalls'
import { LANGS } from './lang'
import { auntyClip, phraseClip, lineClip, sellerClip, sellerRecordings } from './recordings'
import { auntyVoice, auntyWhispers, clipVoice, sellerVoice } from './voices'

const kn = learnPack('kn')

describe('clip paths', () => {
  test('a line that names a price has one clip per price', () =>
    expect(sellerClip(kn, 'morning', 'lower', 55)).toBe('/audio/kn/morning/lower-55.mp3'))
  test('a line without a price has one clip', () =>
    expect(sellerClip(kn, 'morning', 'deal', 55)).toBe('/audio/kn/morning/deal.mp3'))
  test('aunty speaks the home language', () => expect(auntyClip('hi', 'saved')).toBe('/audio/hi/aunty/saved.mp3'))
  test('phrases can be heard', () => expect(phraseClip('kn', 'ate')).toBe('/audio/kn/phrases/ate.mp3'))
})

test('aunty talks normally in Hindi, where the whisper sounded robotic', () => {
  expect(auntyWhispers('hi')).toBe(false)
  expect(auntyWhispers('kn')).toBe(true)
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
  test('cover the last kilo, with the rival in a voice of her own', () => {
    for (const bid of [50, 55, 60]) expect(recordings).toHaveProperty([`/audio/kn/evening/rival_bids-${bid}.mp3`])
    expect(recordings['/audio/kn/evening/open-45.mp3']).toContain('ನಲವತ್ತೈದು')
    for (const line of ['warmed', 'yours', 'theirs']) {
      expect(recordings).toHaveProperty([`/audio/kn/evening/${line}.mp3`])
    }
    const speaker = (clip: string) => clipVoice('kn', `/audio/kn/${clip}.mp3`)
    expect(speaker('evening/warmed')).toBe(sellerVoice('kn', 'morning'))
    expect(speaker('evening/rival_bids-50')).toBe(sellerVoice('kn', 'phrases'))
    expect(speaker('noon/open-80')).toBe(sellerVoice('kn', 'noon'))
  })
  test('Manju repeats himself in the same words at closing time', () => {
    const clip = lineClip(kn, startRival(), 'again')
    expect(clip).toBe('/audio/kn/morning/again.mp3')
    expect(recordings).toHaveProperty([clip])
    expect(lineClip(kn, startRival(), 'nudge')).toBe('/audio/kn/morning/nudge.mp3')
  })
  test('cover the customer in the afternoon, who comes back as the rival', () => {
    expect(recordings['/audio/kn/afternoon/open-30.mp3']).toContain('ಮೂವತ್ತು')
    for (const offer of [35, 40, 45, 50, 55]) {
      expect(recordings).toHaveProperty([`/audio/kn/afternoon/raise-${offer}.mp3`])
    }
    for (const line of ['secret', 'sold', 'leave', 'again', 'nudge']) {
      expect(lineClip(kn, startSell(), line as 'secret')).toBe(`/audio/kn/afternoon/${line}.mp3`)
      expect(recordings).toHaveProperty([`/audio/kn/afternoon/${line}.mp3`])
    }
    expect(clipVoice('kn', '/audio/kn/afternoon/open-30.mp3')).toBe(
      clipVoice('kn', '/audio/kn/evening/rival_bids-50.mp3'),
    )
  })
  test('never read out a digit or an unfilled price', () => {
    for (const [clip, text] of Object.entries(recordings)) expect(text, clip).not.toMatch(/[\d{}]/)
  })
  test('stay affordable', () => {
    const characters = Object.values(recordings).join('').length + Object.values(homePack('hi').aunty).join('').length
    expect(characters).toBeLessThan(5000)
  })
})

test.each(LANGS)('%s is spoken by voices made for it, with a different one for each seller', (lang) => {
  const [manju, ...others] = [
    ...(['morning', 'noon', 'phrases'] as const).map((role) => sellerVoice(lang, role)),
    auntyVoice(lang),
  ]
  expect(others).not.toContain(manju)
  // Bulbul names its Odia voices with the standard code.
  const voice = new RegExp(`^[a-z]+_${lang === 'od' ? 'or' : lang}_[a-z]+$`)
  for (const each of [manju, ...others]) expect(each).toMatch(voice)
})
