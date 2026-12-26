import {
  AuthApiError,
  AuthInvalidJwtError,
  AuthRetryableFetchError,
  AuthSessionMissingError,
} from '@supabase/supabase-js'
import { beforeAll, beforeEach, describe, expect, test, vi } from 'vitest'
import { mergeGuest, mergeSessions, tokenOwner, type Accounts, type Session } from './merge'
import { testDb } from './testDb'

let t: Awaited<ReturnType<typeof testDb>>
let accounts: Accounts
let guest: string
let account: string

const today = new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10)

beforeAll(async () => {
  t = await testDb()
  accounts = {
    isGuest: async (id) => {
      const { rows } = await t.db.query<{ is_anonymous: boolean }>(
        'select is_anonymous from auth.users where id = $1',
        [id],
      )
      return rows[0]?.is_anonymous ?? null
    },
    remove: async (id) => void (await t.db.query('delete from auth.users where id = $1', [id])),
  }
})

beforeEach(async () => {
  guest = await t.addUser(true)
  account = await t.addUser(false)
  for (const user of [guest, account]) {
    await t.rpc('new_game', { p_user: user, p_stall: 'morning', p_home: 'hi', p_learn: 'kn', p_state: { ask: 80 } })
  }
})

const rows = async (sql: string) => (await t.db.query(sql, [account])).rows
const phrase = (user: string, id: string, day: string, helped: boolean) =>
  t.db.query('insert into phrase_days values ($1, $2, $3, $4, $5)', [user, 'kn', id, day, helped])
const sticker = (user: string, id: string, at: string) =>
  t.db.query('insert into stickers values ($1, $2, $3, $4)', [user, id, 'kn', at])

test('keeps both sets of games', async () => {
  await mergeGuest(t.rpc, accounts, guest, account)
  expect(await rows('select id from games where user_id = $1')).toHaveLength(2)
})

test('keeps every sticker once, with the date it was first earned', async () => {
  await sticker(guest, 'first_bargain', '2026-12-20T10:00:00Z')
  await sticker(account, 'first_bargain', '2026-12-22T10:00:00Z')
  await sticker(guest, 'solo', '2026-12-21T10:00:00Z')
  await mergeGuest(t.rpc, accounts, guest, account)
  expect(await rows('select sticker, earned_at from stickers where user_id = $1 order by sticker')).toEqual([
    { sticker: 'first_bargain', earned_at: new Date('2026-12-20T10:00:00Z') },
    { sticker: 'solo', earned_at: new Date('2026-12-21T10:00:00Z') },
  ])
})

test('keeps all market days', async () => {
  await t.db.query(`insert into market_days values ($1, '2026-12-01'), ($2, '2026-12-02')`, [guest, account])
  await mergeGuest(t.rpc, accounts, guest, account)
  expect(await rows('select day::text from market_days where user_id = $1 order by day')).toEqual([
    { day: '2026-12-01' },
    { day: '2026-12-02' },
    { day: today },
  ])
})

test('a phrase said alone by either of them counts as said alone', async () => {
  await phrase(guest, 'less', '2026-12-01', false)
  await phrase(account, 'less', '2026-12-01', true)
  await phrase(guest, 'ate', '2026-12-01', true)
  await mergeGuest(t.rpc, accounts, guest, account)
  expect(await rows('select phrase_id, helped from phrase_days where user_id = $1 order by phrase_id')).toEqual([
    { phrase_id: 'ate', helped: true },
    { phrase_id: 'less', helped: false },
  ])
})

test('merging twice changes nothing', async () => {
  await sticker(guest, 'solo', '2026-12-21T10:00:00Z')
  await mergeGuest(t.rpc, accounts, guest, account)
  await mergeGuest(t.rpc, accounts, guest, account)
  expect(await rows('select id from games where user_id = $1')).toHaveLength(2)
  expect(await rows('select sticker from stickers where user_id = $1')).toHaveLength(1)
})

test('the empty guest account is removed', async () => {
  await mergeGuest(t.rpc, accounts, guest, account)
  expect(await accounts.isGuest(guest)).toBeNull()
})

// A guest who signs up keeps the same id, so an old guest token can point at a real account.
test('a player merged with themselves is left alone', async () => {
  await mergeGuest(t.rpc, accounts, guest, guest)
  expect(await accounts.isGuest(guest)).toBe(true)
})

test('someone who has since signed up is never merged away', async () => {
  const other = await t.addUser(false)
  await t.rpc('new_game', { p_user: other, p_stall: 'noon', p_home: 'hi', p_learn: 'kn', p_state: { ask: 80 } })
  await mergeGuest(t.rpc, accounts, other, account)
  expect(await accounts.isGuest(other)).toBe(false)
  expect(await rows('select id from games where user_id = $1')).toHaveLength(1)
})

test('players cannot call the merge themselves', async () => {
  await expect(t.asPlayer(guest, `select public.merge_guest('${account}', '${guest}')`)).rejects.toThrow(/permission/)
})

describe('whose token it is', () => {
  const asking = (answer: object) => tokenOwner({ getClaims: vi.fn().mockResolvedValue(answer) }, 'token')
  const failing = (error: Error) => asking({ data: null, error })

  test('is read from a genuine token, even an expired one', async () => {
    const getClaims = vi.fn().mockResolvedValue({ data: { claims: { sub: 'guest' } }, error: null })
    expect(await tokenOwner({ getClaims }, 'token')).toBe('guest')
    expect(getClaims).toHaveBeenCalledWith('token', { allowExpired: true })
  })
  test('is nobody for a forged or refused token', async () => {
    expect(await failing(new AuthInvalidJwtError('Invalid JWT signature'))).toBeNull()
    expect(await failing(new AuthApiError('refused', 403, 'bad_jwt'))).toBeNull()
    expect(await failing(new AuthSessionMissingError())).toBeNull()
  })
  // Otherwise the guest's cookie would be thrown away, and everything they earned with it.
  test.each([
    new AuthRetryableFetchError('network down', 0),
    new AuthApiError('our own key is wrong', 401, undefined),
    new AuthApiError('broken', 500, 'unexpected_failure'),
    new AuthApiError('too many', 429, 'over_request_rate_limit'),
  ])('is not decided when Supabase cannot answer: %s', async (error) => {
    await expect(failing(error)).rejects.toThrow()
  })
})

const session = (id: string, isGuest: boolean) => ({ id, guest: isGuest, name: null })
/** Stands in for checking a token's signature: only this one is genuine. */
const whoIs = async (token: string) => (token === 'genuine' ? guest : null)
const merge = (account: Session | null, token?: string) =>
  mergeSessions({ rpc: t.rpc, accounts, whoIs }, account, token)

test('merges when the player proves both sessions', async () => {
  expect(await merge(session(account, false), 'genuine')).toBe('merged')
  expect(await rows('select id from games where user_id = $1')).toHaveLength(2)
})

test.each([
  ['nobody is signed in', () => null, 'genuine', 'signed_out'],
  ['still a guest', () => session(account, true), 'genuine', 'still_guest'],
  ['a forged guest token', () => session(account, false), 'forged', 'nothing'],
  ['no guest token', () => session(account, false), undefined, 'nothing'],
])('refuses with %s', async (_, who, token, outcome) => {
  expect(await merge(who(), token)).toBe(outcome)
  expect(await rows('select id from games where user_id = $1')).toHaveLength(1)
})
