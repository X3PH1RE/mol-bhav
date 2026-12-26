import { describe, expect, test } from 'vitest'
import { openingAsk } from './gossip'
import { applyMove, startHaggle } from './haggle'
import { STALLS } from './stalls'
import type { Move, StallId } from './types'

const warmth: Move = { kind: 'warmth' }
const probe: Move = { kind: 'probe' }
const counter: Move = { kind: 'counter' }
const accept: Move = { kind: 'accept' }
const rude: Move = { kind: 'rude' }
const offtopic: Move = { kind: 'offtopic' }
const offer = (amount: number): Move => ({ kind: 'offer', amount })

const play = (id: StallId, ...moves: Move[]) =>
  moves.reduce((state, move) => applyMove(state, move).state, startHaggle(STALLS[id]))
const lastLine = (id: StallId, ...moves: Move[]) => applyMove(play(id, ...moves.slice(0, -1)), moves.at(-1)!).line

describe('price', () => {
  test('the mockup round goes 80, 70, 55', () => {
    expect(play('morning').price).toBe(80)
    expect(play('morning', warmth).price).toBe(70)
    expect(play('morning', warmth, counter).price).toBe(55)
    expect(play('morning', warmth, counter, accept)).toMatchObject({ status: 'deal', paid: 55 })
  })
  test('finding the secret twice only helps once', () => expect(play('morning', warmth, warmth).price).toBe(70))
  test('each seller has a different way in', () => {
    expect(play('noon', warmth)).toMatchObject({ secretFound: false, price: 80 })
    expect(play('noon', probe)).toMatchObject({ secretFound: true, price: 70 })
  })
  test('nagging without the secret earns 5 rupees once', () =>
    expect(play('morning', counter, counter, counter).price).toBe(75))
  test('nagging first does not use up the big discount', () =>
    expect(play('morning', counter, warmth, counter).price).toBe(50))
  test('the price never goes below the lowest', () =>
    expect(play('morning', warmth, counter, counter, counter).price).toBe(50))
})

describe('naming a price', () => {
  test('the solo round can end at 45', () =>
    expect(play('noon', probe, counter, offer(45))).toMatchObject({ status: 'deal', paid: 45 }))
  test('a low offer without the secret is met halfway, not below the guarded price', () =>
    expect(play('morning', offer(40))).toMatchObject({ status: 'open', price: 65 }))
  test('repeating a low offer does not wear the seller down', () =>
    expect(play('morning', offer(40), offer(40), offer(40)).price).toBe(65))
  test('offering more than the price only pays the price', () =>
    expect(play('morning', offer(200))).toMatchObject({ status: 'deal', paid: 80 }))
})

describe('manners and turns', () => {
  test('rudeness costs 5 rupees, up to 10 above asking', () => {
    expect(play('morning', rude)).toMatchObject({ price: 85, mood: 'annoyed' })
    expect(play('morning', rude, rude, rude, rude).price).toBe(90)
  })
  test('an unclear remark costs nothing', () =>
    expect(play('morning', { kind: 'unclear' })).toEqual(startHaggle(STALLS.morning)))
  test('the sixth turn brings a final price', () => {
    expect(play('morning', ...Array<Move>(5).fill(offtopic)).status).toBe('open')
    expect(play('morning', ...Array<Move>(6).fill(offtopic)).status).toBe('final')
  })
  test('at the final price you can take it or leave it', () => {
    const six = Array<Move>(6).fill(offtopic)
    expect(play('morning', ...six, accept)).toMatchObject({ status: 'deal', paid: 80 })
    expect(play('morning', ...six, counter)).toMatchObject({ status: 'left', price: 80 })
    expect(play('morning', ...six, { kind: 'unclear' }).status).toBe('final')
  })
  test('a finished game does not change', () => {
    const done = play('morning', accept)
    expect(applyMove(done, counter).state).toEqual(done)
  })
})

describe('what the seller says', () => {
  test.each<[string, StallId, Move[]]>([
    ['secret', 'morning', [warmth]],
    ['small_talk', 'morning', [warmth, warmth]],
    ['lower', 'morning', [warmth, counter]],
    ['refuse', 'morning', [counter, counter]],
    ['halfway', 'morning', [offer(40)]],
    ['refuse', 'morning', [offer(40), offer(40)]],
    ['deal', 'morning', [accept]],
    ['rude', 'morning', [rude]],
    ['again', 'morning', [{ kind: 'unclear' }]],
    ['final', 'morning', Array<Move>(6).fill(offtopic)],
  ])('%s', (line, id, moves) => expect(lastLine(id, ...moves)).toBe(line))
})

describe('gossip', () => {
  test('overpaying at the first stall raises the next asking price', () => {
    expect(openingAsk(STALLS.noon, 70)).toBe(90)
    expect(openingAsk(STALLS.noon, 65)).toBe(80)
    expect(openingAsk(STALLS.noon, 55)).toBe(80)
    expect(openingAsk(STALLS.noon)).toBe(80)
  })
  test('a raised asking price is where haggling starts', () =>
    expect(startHaggle(STALLS.noon, 90)).toMatchObject({ ask: 90, price: 90 }))
})

test('accepting pays the price, even if an amount was misheard along with it', () => {
  const six = Array<Move>(6).fill(offtopic)
  expect(play('morning', ...six, { kind: 'accept', amount: 5 }).paid).toBe(80)
})

test('the price on the scale is the price paid', () =>
  expect(play('morning', offer(65))).toMatchObject({ status: 'deal', paid: 65, price: 65 }))
