import { describe, expect, test } from 'vitest'
import { applySell, COST, profit, startSell } from './sell'
import type { Move, SellState } from './types'

const warmth: Move = { kind: 'warmth' }
const praise: Move = { kind: 'praise' }
const hold: Move = { kind: 'hold' }
const agree: Move = { kind: 'accept' }
const chat: Move = { kind: 'offtopic' }
const lower = (amount: number): Move => ({ kind: 'offer', amount })
const after = (...moves: Move[]) => moves.reduce<SellState>((s, move) => applySell(s, move).state, startSell())

/** The most anyone can sell for with these moves, trying them in every order. */
function best(moves: Move[], s = startSell()): number {
  if (s.status !== 'open') return s.paid ?? 0
  return Math.max(...moves.map((move) => best(moves, applySell(s, move).state)))
}

describe('minding the stall', () => {
  test('the customer opens at 30, below what the tomatoes cost', () => {
    expect(startSell()).toMatchObject({ stall: 'afternoon', ask: 60, price: 30, limit: 50, status: 'open' })
    expect(startSell().price).toBeLessThan(COST)
  })
  test('a kind word brings out her guests, and she will go up to 55', () => {
    expect(applySell(startSell(), warmth)).toMatchObject({
      state: { secretFound: true, limit: 55, price: 30, mood: 'warm' },
      line: 'secret',
    })
    expect(applySell(after(warmth), warmth)).toMatchObject({ state: { limit: 55, price: 30 }, line: 'refuse' })
  })
  test('praising the tomatoes raises her offer by 10, once', () => {
    expect(applySell(startSell(), praise)).toMatchObject({ state: { price: 40 }, line: 'raise' })
    expect(applySell(after(praise), praise)).toMatchObject({ state: { price: 40 }, line: 'refuse' })
  })
  test('holding firm raises it by 5, up to her limit', () => {
    expect(applySell(startSell(), hold)).toMatchObject({ state: { price: 35 }, line: 'raise' })
    expect(applySell(after(praise, hold, hold, chat), hold)).toMatchObject({ state: { price: 50 }, line: 'refuse' })
  })
  test('holding firm three times in a row sends her away', () => {
    expect(applySell(after(hold, hold), hold)).toMatchObject({ state: { status: 'left' }, line: 'leave' })
    expect(after(hold, hold, praise, hold, hold).status).toBe('open')
  })
  test('she takes a price close to her offer, and never pays less than she has offered', () => {
    expect(applySell(after(praise), lower(45))).toMatchObject({ state: { status: 'deal', paid: 45 }, line: 'sold' })
    expect(after(praise, lower(20)).paid).toBe(40)
  })
  test('coming down part of the way brings her up by 5', () => {
    expect(applySell(startSell(), lower(55))).toMatchObject({ state: { price: 35, ask: 55 }, line: 'raise' })
  })
  test('repeating a price is holding firm', () => {
    expect(after(lower(60), lower(60), lower(60)).status).toBe('left')
    expect(after(lower(55), lower(55), lower(55), lower(55)).status).toBe('left')
  })
  test('she never goes above her limit', () => {
    expect(after(praise, hold, hold, lower(52))).toMatchObject({ status: 'open', price: 50 })
  })
  test('agreeing sells at her offer, and too early is a loss', () => {
    expect(applySell(startSell(), agree)).toMatchObject({ state: { status: 'deal', paid: 30 }, line: 'sold' })
    expect([30, 35, 55].map(profit)).toEqual([-5, 0, 20])
  })
  test('rudeness costs 10, but never below her first offer', () => {
    expect(applySell(after(praise, hold), { kind: 'rude' })).toMatchObject({
      state: { price: 35, mood: 'annoyed' },
      line: 'refuse',
    })
    expect(after({ kind: 'rude' }).price).toBe(30)
  })
  test('kindness always earns more than hard bargaining alone', () => {
    const bargaining = [praise, hold, agree, chat, lower(55), lower(50), lower(45)]
    expect(best(bargaining)).toBe(50)
    expect(best([...bargaining, warmth])).toBe(55)
  })
  test('she leaves after six turns', () => {
    const s = after(chat, chat, chat, chat, chat)
    expect(applySell(s, chat)).toMatchObject({ state: { status: 'left' }, line: 'leave' })
    expect(applySell(s, agree).line).toBe('sold')
  })
  test('being unclear costs nothing', () => {
    const s = after(hold, hold)
    expect(applySell(s, { kind: 'unclear' })).toEqual({ state: s, line: 'again' })
  })
  test('nothing changes once it is over', () => {
    const sold = after(praise, agree)
    const gone = after(hold, hold, hold)
    expect(applySell(sold, hold)).toEqual({ state: sold, line: 'sold' })
    expect(applySell(gone, agree)).toEqual({ state: gone, line: 'leave' })
  })
})
