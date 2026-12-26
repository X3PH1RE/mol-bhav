import { beforeAll, describe, expect, test } from 'vitest'
import { startHaggle } from '@/engine/haggle'
import { STALLS } from '@/engine/stalls'
import { gameStore } from './games'
import { phraseStatus, streak, totals, week, type Khata } from './khata'
import { testDb } from './testDb'

const alone = (day: string) => ({ day, helped: false })

describe('phraseStatus', () => {
  test('two days without help is known', () => {
    expect(phraseStatus([alone('2026-12-25'), alone('2026-12-27')])).toBe('know')
  })
  test('twice on the same day still needs practice', () => {
    expect(phraseStatus([alone('2026-12-25'), alone('2026-12-25')])).toBe('practise')
  })
  test('days with help do not count', () => {
    expect(phraseStatus([alone('2026-12-25'), { day: '2026-12-26', helped: true }])).toBe('practise')
  })
})

describe('days in a row', () => {
  test('count back from today, across a new year', () => {
    expect(streak(['2026-12-30', '2026-12-31', '2027-01-01'], '2027-01-01')).toBe(3)
  })
  test('are not lost before today is played', () => {
    expect(streak(['2026-12-25', '2026-12-26'], '2026-12-27')).toBe(2)
  })
  test('are lost after a missed day', () => {
    expect(streak(['2026-12-25', '2026-12-26'], '2026-12-28')).toBe(0)
  })
  test('stop at a gap', () => {
    expect(streak(['2026-12-23', '2026-12-25', '2026-12-26'], '2026-12-26')).toBe(2)
  })
})

describe('week', () => {
  const played = (days: string[], today: string) =>
    week(days, today).map(({ name, played }) => (played ? name : `(${name})`))

  test('starts with the run and shows the days to come', () => {
    expect(played(['2026-12-25', '2026-12-26', '2026-12-27'], '2026-12-27')).toEqual([
      'Fri',
      'Sat',
      'Sun',
      '(Mon)',
      '(Tue)',
      '(Wed)',
      '(Thu)',
    ])
  })
  test('ends today once the run is a week long', () => {
    const days = Array.from({ length: 9 }, (_, i) => `2026-12-${20 + i}`)
    expect(played(days, '2026-12-28')).toEqual(['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'])
  })
  test('starts today after a break', () => {
    expect(played(['2026-12-01'], '2026-12-27')[0]).toBe('(Sun)')
  })
})

describe('totals', () => {
  const khata = (more: Partial<Khata>): Khata => ({
    today: '2026-12-26',
    days: [],
    deals: [],
    best: { morning: null, solo: null, afternoon: null },
    phrases: [],
    stickers: [],
    ...more,
  })
  test('add up every day, from the usual price', () => {
    const deals = [
      { day: '2026-12-25', stall: 'morning', paid: 55 },
      { day: '2026-12-25', stall: 'noon', paid: 45 },
      { day: '2026-12-26', stall: 'morning', paid: 70 },
      { day: '2026-12-26', stall: 'noon', paid: 90 },
    ] as const
    expect(totals(khata({ deals: [...deals], best: { morning: 55, solo: 45, afternoon: null } }))).toEqual({
      saved: 70,
      first_bargain: 60,
      solo: 35,
      stall: 0,
    })
  })
  test('count the last kilo from its own usual price', () => {
    const deals = [{ day: '2026-12-25', stall: 'evening', paid: 55 } as const]
    expect(totals(khata({ deals })).saved).toBe(5)
  })
  test('a sticker keeps its best price after a worse replay', () => {
    const deals = [{ day: '2026-12-25', stall: 'morning', paid: 80 } as const]
    expect(totals(khata({ deals, best: { morning: 55, solo: null, afternoon: null } }))).toEqual({
      saved: 0,
      first_bargain: 25,
      solo: 0,
      stall: 0,
    })
  })
  test('what the stall earned is on its sticker, not in the savings', () => {
    const deals = [{ day: '2026-12-25', stall: 'afternoon', paid: 40 } as const]
    const best = { morning: null, solo: null, afternoon: 55 }
    expect(totals(khata({ deals, best }))).toMatchObject({ saved: 0, first_bargain: 0, stall: 20 })
    expect(totals(khata({ best: { ...best, afternoon: 30 } })).stall).toBe(0)
  })
})

describe('reading a khata', () => {
  let t: Awaited<ReturnType<typeof testDb>>
  beforeAll(async () => void (t = await testDb()))

  const deal = (user: string, stall: string, paid: number, at: string, helped = true, lang = 'kn') =>
    t.db.query(
      `insert into games (user_id, stall, home_lang, learn_lang, state, status, asked, paid, helped, created_at)
       values ($1, $2, 'hi', $6, '{}', 'deal', 80, $3, $5, $4)`,
      [user, stall, paid, at, helped, lang],
    )

  test('a new player has an empty one', async () => {
    const khata = await gameStore(t.rpc).readKhata(await t.addUser(), 'kn')
    expect(khata).toEqual({
      today: expect.stringMatching(/^\d{4}-\d\d-\d\d$/),
      days: [],
      deals: [],
      best: { morning: null, solo: null, afternoon: null },
      phrases: [],
      stickers: [],
    })
  })

  test('the day changes at midnight in India', async () => {
    const user = await t.addUser()
    await deal(user, 'morning', 60, '2026-12-25T18:29:00Z')
    await deal(user, 'morning', 55, '2026-12-25T18:31:00Z')
    expect((await gameStore(t.rpc).readKhata(user, 'kn')).deals).toEqual([
      { day: '2026-12-25', stall: 'morning', paid: 60 },
      { day: '2026-12-26', stall: 'morning', paid: 55 },
    ])
  })

  test('the last deal of the day counts, and only in this language', async () => {
    const user = await t.addUser()
    await deal(user, 'noon', 45, '2026-12-25T06:00:00Z', false)
    await deal(user, 'noon', 40, '2026-12-25T06:30:00Z', true)
    await deal(user, 'noon', 70, '2026-12-25T07:00:00Z', true)
    await deal(user, 'noon', 41, '2026-12-25T08:00:00Z', false, 'ta')
    const khata = await gameStore(t.rpc).readKhata(user, 'kn')
    expect(khata.deals).toEqual([{ day: '2026-12-25', stall: 'noon', paid: 70 }])
    expect(khata.best).toEqual({ morning: null, solo: 45, afternoon: null })
  })

  test('the best sale is the dearest one', async () => {
    const user = await t.addUser()
    await deal(user, 'afternoon', 55, '2026-12-25T10:00:00Z')
    await deal(user, 'afternoon', 40, '2026-12-25T11:00:00Z')
    expect((await gameStore(t.rpc).readKhata(user, 'kn')).best.afternoon).toBe(55)
  })

  test('lists phrases, stickers and days', async () => {
    const user = await t.addUser()
    await t.db.query(`insert into market_days values ($1, '2026-12-25'), ($1, '2026-12-24')`, [user])
    await t.db.query(`insert into stickers values ($1, 'solo', 'kn', now()), ($1, 'solo', 'ta', now())`, [user])
    await t.db.query(
      `insert into phrase_days values ($1, 'kn', 'less', '2026-12-25', false), ($1, 'kn', 'less', '2026-12-24', true),
         ($1, 'ta', 'ate', '2026-12-24', true)`,
      [user],
    )
    expect(await gameStore(t.rpc).readKhata(user, 'kn')).toMatchObject({
      days: ['2026-12-24', '2026-12-25'],
      stickers: ['solo'],
      phrases: [
        {
          id: 'less',
          days: [
            { day: '2026-12-24', helped: true },
            { day: '2026-12-25', helped: false },
          ],
        },
      ],
    })
  })

  test('players cannot read each other through it', async () => {
    const user = await t.addUser()
    await expect(t.asPlayer(user, `select public.read_khata('${user}', 'kn')`)).rejects.toThrow(/permission/)
  })
})

describe('languages', () => {
  test('come back on a new device as they were last played', async () => {
    const t = await testDb()
    const user = await t.addUser()
    const games = gameStore(t.rpc)
    expect(await games.readPair(user)).toBeNull()
    const state = startHaggle(STALLS.morning)
    await games.create(user, { stall: 'morning', home: 'hi', learn: 'kn', state })
    await games.create(user, { stall: 'morning', home: 'en', learn: 'ta', state })
    expect(await games.readPair(user)).toEqual({ home: 'en', learn: 'ta' })
    expect(await games.readPair(await t.addUser())).toBeNull()
  })
})
