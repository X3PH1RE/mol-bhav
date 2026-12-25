import { beforeAll, beforeEach, expect, test } from 'vitest'
import { gameStore, type GameStore } from '@/data/games'
import { testDb } from '@/data/testDb'
import type { StallId } from '@/engine/types'
import { openGame } from '../game/game'
import { isCode, shareBest } from './challenge'

let t: Awaited<ReturnType<typeof testDb>>
let store: GameStore
let user: string

beforeAll(async () => {
  t = await testDb()
  store = gameStore(t.rpc)
}, 30_000)
beforeEach(async () => void (user = await t.addUser()))

const deal = async (stall: StallId, asked: number, paid: number, daysAgo = 0) => {
  const { rows } = await t.db.query<{ id: string }>(
    `insert into games (user_id, stall, home_lang, learn_lang, state, status, asked, paid, created_at)
     values ($1, $2, 'hi', 'kn', '{"secretFound": true}', 'deal', $3, $4, now() - $5 * interval '1 day') returning id`,
    [user, stall, asked, paid, daysAgo],
  )
  return rows[0].id
}

test('a challenge copies the stall, language and opening price', async () => {
  await deal('noon', 90, 45)
  const challenge = await shareBest(store, user, 'kn')
  expect(challenge).toEqual({ code: expect.any(String), stall: 'noon', lang: 'kn', ask: 90, paid: 45 })
  expect(isCode(challenge!.code)).toBe(true)
})

test('it says nothing about the secret or the player', async () => {
  await deal('noon', 80, 45)
  const { code } = (await shareBest(store, user, 'kn'))!
  expect(Object.keys((await store.readChallenge(code))!).sort()).toEqual(['ask', 'code', 'lang', 'paid', 'stall'])
})

test('the bigger saving of the day is shared', async () => {
  await deal('morning', 80, 55)
  await deal('noon', 90, 70)
  expect(await shareBest(store, user, 'kn')).toMatchObject({ stall: 'morning', paid: 55 })
})

test('sharing the same deal again gives the same link', async () => {
  await deal('morning', 80, 55)
  const codes = await Promise.all([shareBest(store, user, 'kn'), shareBest(store, user, 'kn')])
  expect(codes[0]!.code).toBe(codes[1]!.code)
})

test.each([
  ['nothing bought', async () => {}],
  ['the full price paid', () => deal('noon', 80, 80)],
  ['a deal from another day', () => deal('morning', 80, 55, 2)],
])('there is nothing to share with %s', async (_, buy) => {
  await buy()
  expect(await shareBest(store, user, 'kn')).toBeNull()
})

test('the database refuses to share a deal from another day', async () => {
  await deal('noon', 80, 45, 2)
  expect(await store.createChallenge(user, 'kn', 'noon', 'abcdefgh')).toBeNull()
})

test('a friend starts from the same opening price', async () => {
  await deal('noon', 90, 45)
  const challenge = await shareBest(store, user, 'kn')
  const friend = await t.addUser()
  const game = await openGame(store, friend, { stall: 'morning', home: 'hi', learn: 'kn' }, challenge)
  expect(game.state).toMatchObject({ stall: 'noon', ask: 90, price: 90, secretFound: false })
})

test('an unknown code opens a normal game', async () => {
  expect(await store.readChallenge('zzzzzzzz')).toBeNull()
  const game = await openGame(store, user, { stall: 'morning', home: 'hi', learn: 'kn' }, null)
  expect(game.state).toMatchObject({ stall: 'morning', ask: 80 })
})

test('the link stops working when the player deletes their khata', async () => {
  await deal('morning', 80, 55)
  const { code } = (await shareBest(store, user, 'kn'))!
  await t.db.query('delete from auth.users where id = $1', [user])
  expect(await store.readChallenge(code)).toBeNull()
})

test.each(['', 'abcdefg', 'abcdefghj', 'abcdefg1', 'ABCDEFGH', "abcdefg'", undefined])('%s is not a code', (code) => {
  expect(isCode(code)).toBe(false)
})
