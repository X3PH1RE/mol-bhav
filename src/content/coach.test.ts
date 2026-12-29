import { describe, expect, test } from 'vitest'
import { applyMove, startHaggle } from '@/engine/haggle'
import { STALLS } from '@/engine/stalls'
import type { HaggleState } from '@/engine/types'
import { homePack, learnPack } from '.'
import { coach } from './coach'

const kn = learnPack('kn')
const hi = homePack('hi')
const start = startHaggle(STALLS.morning)
const follow = (state: HaggleState) => {
  const phrase = kn.phrases.find((p) => p.id === coach(state).phraseId)!
  return applyMove(state, { kind: phrase.kind, amount: phrase.amount }).state
}

describe('coach', () => {
  test('doing what aunty says gets the tomatoes for his lowest price in four goes', () => {
    const prices = [start]
    while (prices.at(-1)!.status === 'open') prices.push(follow(prices.at(-1)!))
    expect(prices.map((s) => s.price)).toEqual([80, 70, 55, 50, 50])
    expect(prices.at(-1)).toMatchObject({ status: 'deal', paid: STALLS.morning.floor })
  })
  test('after rudeness she says to be nice', () =>
    expect(coach(applyMove(start, { kind: 'rude' }).state)).toEqual({ aunty: 'be_nice', phraseId: 'ate' }))
  test('at the final price she says to take it', () =>
    expect(coach({ ...start, status: 'final' })).toEqual({ aunty: 'take_it', phraseId: 'ok_give' }))
  test('she repeats the same phrase after a nudge or an unclear try', () => {
    expect(coach(start, 'nudge')).toEqual({ aunty: 'nudge', phraseId: 'ate' })
    expect(coach(start, 'again')).toEqual({ aunty: 'again', phraseId: 'ate' })
  })
  test('she always has a line and a phrase that exist', () => {
    const states = [start, follow(start), follow(follow(start)), follow(follow(follow(start)))]
    for (const state of states) {
      const advice = coach(state)
      expect(hi.aunty[advice.aunty]).toBeTruthy()
      expect(kn.phrases.some((p) => p.id === advice.phraseId)).toBe(true)
    }
  })
})
