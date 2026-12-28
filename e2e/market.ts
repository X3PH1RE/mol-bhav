import type { Page } from '@playwright/test'
import type { Khata } from '../src/data/khata'
import { DEFAULT_PAIR, type Pair } from '../src/data/languages'
import type { Day } from '../src/data/progress'
import { openingAsk } from '../src/engine/gossip'
import { play } from '../src/engine/game'
import { startHaggle } from '../src/engine/haggle'
import { startRival } from '../src/engine/rival'
import { startSell } from '../src/engine/sell'
import { STALLS } from '../src/engine/stalls'
import type { GameState, Move, PlaceId } from '../src/engine/types'
import type { Lang } from '../src/voice/lang'
import { NAMES } from '../src/voice/names'

const GAME = '11111111-1111-4111-8111-111111111111'
const b64 = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')
const PLAYER = '22222222-2222-4222-8222-222222222222'
const session = (guest: boolean) => ({
  access_token: [b64({ alg: 'HS256', typ: 'JWT' }), b64({ sub: PLAYER, guest, exp: 4102444800 }), 'x'].join('.'),
  refresh_token: 'r',
  token_type: 'bearer',
  expires_in: 3600,
  user: { id: PLAYER, aud: 'authenticated', is_anonymous: guest },
})

/** The one challenge that exists. supabase.mjs gives the same one to our server. */
export const CHALLENGE = { code: 'abcdefgh', stall: 'noon', lang: 'kn', ask: 90, paid: 45 }

/** The one code that works, and the one email address that already has a khata. */
export const CODE = '123456'
export const OLD_FRIEND = 'old@example.com'

type Said = Move & { phraseId?: string; heard?: string; meaning?: string }

/** Stands in for Supabase and our two routes. The haggling itself is the real engine. */
export async function openMarket(page: Page, says: Said[] = []) {
  let state: GameState = startHaggle(STALLS.morning)
  let line = 'open'
  let learn = 'kn'
  const day: Day = { morning: null, noon: null, afternoon: null, evening: null, stickers: [] }
  const khata: Khata = {
    today: '2026-12-27',
    days: ['2026-12-27'],
    deals: [],
    best: { morning: null, solo: null, afternoon: null },
    phrases: [],
    stickers: [],
  }
  const account = {
    guest: true,
    name: null as string | null,
    /** The languages last played, sent when the browser has not chosen any. */
    pair: { home: 'hi', learn: 'kn' } as Pair,
    merges: [] as string[],
    mergeFailures: 0,
    deleted: false,
  }
  let helped = false
  const requests: { spoken: boolean; helped: boolean; phraseId?: string; turnKey?: string }[] = []
  const failures: { status: number; error: string }[] = []

  await page.route('http://localhost:3201/**', (route) => {
    const request = route.request()
    const path = new URL(request.url()).pathname.replace('/auth/v1', '')
    const reply = (status: number, json: object) =>
      route.fulfill({
        status,
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-methods': '*',
          'access-control-allow-headers': request.headers()['access-control-request-headers'] ?? '*',
        },
        json,
      })
    if (request.method() === 'OPTIONS') return reply(200, {})
    if (path === '/user/identities/authorize') {
      return reply(200, { url: `http://google.test/?back=${new URL(request.url()).searchParams.get('redirect_to')}` })
    }
    if (path === '/user' && request.method() === 'PUT' && request.postDataJSON().email === OLD_FRIEND) {
      return reply(422, { error_code: 'email_exists', msg: 'taken' })
    }
    if (path === '/user') return reply(200, session(account.guest).user)
    if (path === '/otp' || path === '/logout') return reply(200, {})
    if (path === '/verify') {
      const { token, email, type } = request.postDataJSON()
      const right = token === CODE && type === (email === OLD_FRIEND ? 'email' : 'email_change')
      if (!right) return reply(403, { error_code: 'otp_expired', msg: 'expired' })
      account.guest = false
    }
    return reply(200, session(account.guest))
  })
  await page.route('**/api/khata**', (route) => {
    if (route.request().method() === 'DELETE') {
      account.deleted = true
      return route.fulfill({ status: 204 })
    }
    // A new guest has never played, so our server falls back to its usual pair.
    const played = account.guest ? DEFAULT_PAIR : account.pair
    const pair = new URL(route.request().url()).searchParams.has('learn') ? undefined : played
    return route.fulfill({ json: { ...khata, pair, guest: account.guest, name: account.name } })
  })
  await page.route('**/api/challenge', (route) =>
    day.morning || day.noon
      ? route.fulfill({ json: CHALLENGE })
      : route.fulfill({ status: 404, json: { error: 'nothing_saved' } }),
  )
  await page.route('**/api/merge', async (route) => {
    const cookie = (await route.request().allHeaders()).cookie ?? ''
    account.merges.push(cookie.match(/(?:^|; )guest=([^;]+)/)?.[1] ?? '')
    if (account.mergeFailures-- > 0) return route.fulfill({ status: 500, json: {} })
    return route.fulfill({ headers: { 'set-cookie': 'guest=; path=/; max-age=0' }, json: { outcome: 'merged' } })
  })
  await page.route('**/api/game**', (route) => {
    if (route.request().method() === 'POST') {
      const { stall: id, code, learn: chosen } = route.request().postDataJSON()
      learn = chosen
      line = 'open'
      const place = id as PlaceId
      helped = false
      if (place === 'afternoon' || place === 'evening') {
        state = place === 'afternoon' ? startSell() : startRival()
        return route.fulfill({ json: { gameId: GAME, state, line: 'open' } })
      }
      const stall = STALLS[place]
      const paidBefore = stall.id === 'noon' ? day.morning?.paid : 0
      state = startHaggle(stall, code === CHALLENGE.code ? CHALLENGE.ask : openingAsk(stall, paidBefore))
      return route.fulfill({ json: { gameId: GAME, state, line: state.ask > stall.ask ? 'gossip' : 'open' } })
    }
    return route.fulfill({ json: { gameId: GAME, state, line, home: 'hi', learn } })
  })
  await page.route('**/api/day**', (route) => route.fulfill({ json: { ...day, guest: account.guest } }))
  await page.route('**/api/turn', async (route) => {
    const body = route.request().postDataBuffer()?.toString('latin1') ?? ''
    const field = (name: string) => body.match(new RegExp(`name="${name}"\\r\\n\\r\\n([^\\r]*)`))?.[1]
    const phraseId = field('phraseId')
    const usedHelp = Boolean(phraseId) || field('helped') !== 'false'
    requests.push({ spoken: body.includes('name="clip"'), helped: usedHelp, phraseId, turnKey: field('turnKey') })
    const failure = failures.shift()
    if (failure) return route.fulfill({ status: failure.status, json: { error: failure.error } })

    const kinds = {
      ate: 'warmth',
      regular: 'warmth',
      less: 'counter',
      ok_give: 'accept',
      fresh: 'probe',
      cooking: 'warmth',
      very_fresh: 'praise',
      not_less: 'hold',
      take_it: 'accept',
    } as const
    const move: Said = phraseId ? { kind: kinds[phraseId as keyof typeof kinds], phraseId } : says.shift()!
    const next = play(state, move)
    state = next.state
    line = next.line
    helped ||= usedHelp
    if (state.status === 'deal') day[state.stall] = { asked: state.ask, paid: state.paid!, helped }
    await route.fulfill({
      json: {
        heard: move.heard ?? '...',
        meaning: move.meaning,
        state,
        line: next.line,
        phraseId: move.phraseId,
        wrongLanguage: false,
      },
    })
  })
  return { requests, failures, day, khata, account }
}

/** From the welcome page to aunty's call. */
export async function chooseLanguages(page: Page, { home, learn }: Pair = DEFAULT_PAIR) {
  await page.getByRole('link', { name: 'Start' }).click()
  const pick = (question: string, lang: Lang) =>
    page.getByRole('region', { name: question }).getByRole('button', { name: NAMES[lang].name, exact: true })
  await pick('I speak', home).click()
  await pick('Teach me', learn).click()
  await page.getByRole('button', { name: 'Go to the market' }).click()
  await page.waitForURL('**/call')
}

/** Picks up and listens to this many steps of the call. */
export async function auntyCalls(page: Page, steps: number) {
  await page.getByRole('button', { name: 'Pick up' }).click()
  for (let i = 1; i < steps; i++) await page.getByRole('button', { name: 'Next' }).click()
}

/** The quickest way from the welcome page to the first stall. */
export async function reachFirstStall(page: Page, pair?: Pair) {
  await page.goto('/')
  await chooseLanguages(page, pair)
  await page.getByRole('link', { name: 'Skip the call' }).click()
}
