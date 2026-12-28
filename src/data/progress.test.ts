import { beforeAll, beforeEach, describe, expect, test } from 'vitest'
import { POCKETS } from '@/content/coach'
import { learnPack } from '@/content'
import { openGame } from '@/app/api/game/game'
import { play } from '@/engine/game'
import { COST } from '@/engine/sell'
import type { Move, PlaceId } from '@/engine/types'
import { gameStore, type GameStore } from './games'
import { nextStop, saved, verdict, type Day } from './progress'
import { testDb } from './testDb'

let database: Awaited<ReturnType<typeof testDb>>
let store: GameStore
let user: string

beforeAll(async () => {
  database = await testDb()
  store = gameStore(database.rpc)
}, 30_000)
beforeEach(async () => {
  user = await database.addUser()
})

async function round(stall: PlaceId, moves: Move[], helped = false) {
  const game = await openGame(store, user, { stall, home: 'hi', learn: 'kn' })
  let state = game.state
  for (const move of moves) {
    const next = play(state, move)
    state = next.state
    const key = crypto.randomUUID()
    await store.startTurn(user, game.gameId, key, false)
    await store.finishTurn(game.gameId, key, { heard: '', state, line: next.line, wrongLanguage: false }, helped)
  }
  return state
}

const less: Move = { kind: 'counter' }
const MORNING: Move[] = [{ kind: 'warmth' }, less, { kind: 'accept' }]
const NOON: Move[] = [{ kind: 'probe' }, less, less, less, { kind: 'accept' }]
const day = () => store.readDay(user, 'kn')

describe('a day at the market', () => {
  test('starts empty', async () =>
    expect(await day()).toEqual({ morning: null, noon: null, afternoon: null, evening: null, stickers: [] }))

  test('55 and 45 from 80 each is 60 saved, with both stickers', async () => {
    await round('morning', MORNING, true)
    await round('noon', NOON)
    const today = await day()
    expect(today).toEqual({
      morning: { asked: 80, paid: 55, helped: true },
      noon: { asked: 80, paid: 45, helped: false },
      afternoon: null,
      evening: null,
      stickers: ['first_bargain', 'solo'],
    })
    expect(saved(today)).toBe(60)
  })
  test('buying again gives the latest price and no second sticker', async () => {
    await round('morning', MORNING)
    await round('morning', [less, { kind: 'accept' }])
    expect(await day()).toMatchObject({ morning: { paid: 75 }, stickers: ['first_bargain'] })
  })
  test('walking away saves nothing and gives no sticker', async () => {
    const state = await round('morning', Array<Move>(7).fill({ kind: 'offtopic' }))
    expect(state.status).toBe('left')
    const today = await day()
    expect(today).toEqual({ morning: null, noon: null, afternoon: null, evening: null, stickers: [] })
    expect(saved(today)).toBe(0)
  })
  test('paying the asking price gives no sticker', async () => {
    await round('morning', [{ kind: 'accept' }])
    expect((await day()).stickers).toEqual([])
  })
  test('the solo sticker needs a round without any help', async () => {
    await round('noon', NOON, true)
    expect((await day()).stickers).toEqual([])
  })
  test("yesterday's shopping is not in today's bag, but the sticker stays", async () => {
    await round('morning', MORNING)
    await database.db.query(`update games set created_at = now() - interval '1 day' where user_id = $1`, [user])
    expect(await day()).toEqual({
      morning: null,
      noon: null,
      afternoon: null,
      evening: null,
      stickers: ['first_bargain'],
    })
  })
  test('the last kilo counts, and winning it earns its sticker even above the usual price', async () => {
    const warmth: Move = { kind: 'warmth' }
    expect((await round('evening', Array<Move>(4).fill({ kind: 'offtopic' }))).status).toBe('left')
    expect(await day()).toMatchObject({ afternoon: null, evening: null, stickers: [] })
    await round('evening', [{ kind: 'offer', amount: 65 }], true)
    expect(await day()).toMatchObject({ evening: { asked: 60, paid: 65, helped: true }, stickers: ['rival'] })
    expect(saved(await day())).toBe(0)
    await round('evening', [warmth, warmth, { kind: 'accept' }])
    expect(await day()).toMatchObject({ evening: { asked: 60, paid: 55 }, stickers: ['rival'] })
    expect(saved(await day())).toBe(5)
  })
  test('selling at a profit earns its sticker, and is never counted as a saving', async () => {
    const praise: Move = { kind: 'praise' }
    const agree: Move = { kind: 'accept' }
    await round('afternoon', [agree])
    expect(await day()).toMatchObject({ afternoon: { asked: 60, paid: 30 }, stickers: [] })
    await round('afternoon', [{ kind: 'hold' }, agree])
    expect(await day()).toMatchObject({ afternoon: { paid: COST }, stickers: [] })
    await round('afternoon', [praise, agree], true)
    expect(await day()).toMatchObject({ afternoon: { paid: 40, helped: true }, stickers: ['stall'] })
    expect(saved(await day())).toBe(0)
  })
  test('another player and another language are kept apart', async () => {
    await round('morning', MORNING)
    expect((await store.readDay(user, 'ta')).morning).toBeNull()
    expect((await store.readDay(await database.addUser(), 'kn')).morning).toBeNull()
  })
})

describe('what the results say', () => {
  const bought = (paid: number, asked = 80, helped = false) => ({ asked, paid, helped })
  const bag = (morning: Day['morning'], noon: Day['noon']): Day => ({
    morning,
    noon,
    afternoon: null,
    evening: null,
    stickers: [],
  })

  test('being overcharged after gossip does not count as saving more', () =>
    expect(saved(bag(bought(75), bought(80, 90)))).toBe(5))
  test.each([
    [bag(bought(55), bought(45)), 'solo_better'],
    [bag(bought(55), bought(55)), 'level'],
    [bag(bought(55), bought(75)), 'aunty_better'],
    [bag(bought(55), null), 'half_day'],
    [bag(null, null), 'empty'],
  ])('%j is %s', (today, expected) => expect(verdict(today)).toBe(expected))
})

test('the phrases in the pocket are enough to get the bananas for 45', async () => {
  const phrases = POCKETS.noon.map((id) => learnPack('kn').phrases.find((p) => p.id === id)!)
  const kinds = new Set(phrases.map((p) => p.kind))
  for (const move of NOON) expect(kinds).toContain(move.kind)
  expect((await round('noon', NOON)).paid).toBe(45)
})

test('the pocket at closing time is enough to win as a regular', async () => {
  const moves = POCKETS.evening.map((id) => learnPack('kn').phrases.find((p) => p.id === id)!)
  expect((await round('evening', moves)).paid).toBe(55)
})

test("Manju anna's note is enough to sell for 55", async () => {
  const say = (id: string) => learnPack('kn').selling.find((p) => p.id === id)!
  expect(POCKETS.afternoon).toEqual(['cooking', 'very_fresh', 'not_less', 'take_it'])
  const moves = ['not_less', 'not_less', 'cooking', 'very_fresh', 'not_less', 'take_it'].map(say)
  expect((await round('afternoon', moves)).paid).toBe(55)
})

test('the next stop is the first one not played today', () => {
  const deal = { asked: 80, paid: 55, helped: false }
  const day: Day = { morning: null, noon: null, afternoon: null, evening: null, stickers: [] }
  expect(nextStop(day)).toBe('morning')
  expect(nextStop({ ...day, morning: deal })).toBe('noon')
  // A friend's challenge can open the second stall first.
  expect(nextStop({ ...day, noon: deal })).toBe('morning')
  expect(nextStop({ ...day, morning: deal, noon: deal })).toBe('afternoon')
  expect(nextStop({ ...day, morning: deal, noon: deal, afternoon: deal })).toBe('evening')
  expect(nextStop({ ...day, morning: deal, noon: deal, afternoon: deal, evening: deal })).toBeUndefined()
})
