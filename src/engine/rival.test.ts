import { describe, expect, test } from 'vitest'
import { applyRival, startRival } from './rival'
import type { Move, RivalState } from './types'

const warmth: Move = { kind: 'warmth' }
const accept: Move = { kind: 'accept' }
const chat: Move = { kind: 'offtopic' }
const offer = (amount: number): Move => ({ kind: 'offer', amount })
const after = (...moves: Move[]) => moves.reduce<RivalState>((s, move) => applyRival(s, move).state, startRival())

describe('the last kilo', () => {
  test('starts with the rival ahead', () =>
    expect(startRival()).toMatchObject({ ask: 60, rivalBid: 45, price: 50, favour: 0, status: 'open' }))
  test('the rival adds 5 after each turn and stops at 60', () => {
    expect([after(chat), after(chat, chat), after(chat, chat, chat)].map((s) => s.rivalBid)).toEqual([50, 55, 60])
    expect(after(offer(60)).rivalBid).toBe(60)
    expect(after(offer(60), chat).rivalBid).toBe(60)
  })
  test('she goes above what you offer', () => {
    expect(applyRival(startRival(), accept)).toMatchObject({ state: { rivalBid: 55, price: 60 }, line: 'rival_bids' })
    expect(after(offer(52)).rivalBid).toBe(60)
  })
  test('the seller warms to a kind word, twice at most', () => {
    const steps = [warmth, warmth, warmth].map((_, i) => after(...Array(i).fill(warmth)))
    expect(steps.map((s) => applyRival(s, warmth).line)).toEqual(['warmed', 'warmed', 'rival_bids'])
    expect(after(warmth, warmth, warmth).favour).toBe(2)
  })
  test('a favourite pays only what the rival bid', () => {
    const s = after(warmth, warmth)
    expect(s).toMatchObject({ rivalBid: 55, price: 55 })
    for (const move of [accept, offer(55), offer(70)]) {
      expect(applyRival(s, move)).toMatchObject({ state: { status: 'deal', paid: 55 }, line: 'yours' })
    }
    expect(applyRival(s, offer(50)).state.status).toBe('open')
  })
  test('a favourite wins at her last bid, without her going any higher', () => {
    const s = after({ kind: 'warmth' }, { kind: 'warmth' })
    expect(applyRival(s, accept).state).toMatchObject({ status: 'deal', paid: s.rivalBid, rivalBid: s.rivalBid })
    expect(s.rivalBid).toBeLessThan(60)
  })
  test('anyone else has to go 5 past her limit', () => {
    expect(after(offer(65))).toMatchObject({ status: 'deal', paid: 65, rivalBid: 60 })
    expect(after(offer(90)).paid).toBe(65)
    expect(after(offer(62)).status).toBe('open')
    expect(after(accept, accept, accept)).toMatchObject({ status: 'deal', paid: 65 })
    expect(after(warmth, accept, accept).paid).toBe(65)
  })
  test('kindness is always cheaper than money', () =>
    expect(after(warmth, warmth, accept).paid).toBeLessThan(after(accept, accept, accept).paid!))
  test('rudeness loses the favour you had', () => {
    const s = after(warmth, warmth, { kind: 'rude' })
    expect(s).toMatchObject({ favour: 0, mood: 'annoyed', price: 65 })
  })
  test('after four turns without a sale it is hers', () => {
    const s = after(chat, chat, chat)
    expect(applyRival(s, chat)).toMatchObject({ state: { status: 'left' }, line: 'theirs' })
    expect(applyRival(s, offer(60)).line).toBe('theirs')
    expect(applyRival(s, offer(65)).line).toBe('yours')
  })
  test('being unclear costs nothing', () => {
    const s = after(warmth)
    expect(applyRival(s, { kind: 'unclear' })).toEqual({ state: s, line: 'again' })
  })
  test('nothing changes once it is over', () => {
    const won = after(offer(65))
    const lost = after(chat, chat, chat, chat)
    expect(applyRival(won, warmth)).toEqual({ state: won, line: 'yours' })
    expect(applyRival(lost, accept)).toEqual({ state: lost, line: 'theirs' })
  })
})
