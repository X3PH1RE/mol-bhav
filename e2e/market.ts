import type { Page } from '@playwright/test'
import type { Day } from '../src/data/progress'
import { openingAsk } from '../src/engine/gossip'
import { applyMove, startHaggle } from '../src/engine/haggle'
import { STALLS } from '../src/engine/stalls'
import type { Move, StallId } from '../src/engine/types'

const GAME = '11111111-1111-4111-8111-111111111111'
const b64 = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')
const user = { id: '22222222-2222-4222-8222-222222222222', aud: 'authenticated', is_anonymous: true }
const token = [b64({ alg: 'HS256', typ: 'JWT' }), b64({ sub: user.id, exp: 4102444800 }), 'x'].join('.')

type Said = Move & { phraseId?: string }

/** Stands in for Supabase and our two routes. The haggling itself is the real engine. */
export async function openMarket(page: Page, says: Said[] = []) {
  let state = startHaggle(STALLS.morning)
  const day: Day = { morning: null, noon: null, stickers: [] }
  let helped = false
  const requests: { spoken: boolean; helped: boolean; phraseId?: string; turnKey?: string }[] = []
  const failures: { status: number; error: string }[] = []

  await page.route('http://supabase.test/**', (route) =>
    route.fulfill({
      headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
      json: { access_token: token, refresh_token: 'r', token_type: 'bearer', expires_in: 3600, user },
    }),
  )
  await page.route('**/api/game**', (route) => {
    if (route.request().method() === 'POST') {
      const stall = STALLS[route.request().postDataJSON().stall as StallId]
      state = startHaggle(stall, openingAsk(stall, stall.id === 'noon' ? day.morning?.paid : 0))
      helped = false
      return route.fulfill({ json: { gameId: GAME, state, line: state.ask > stall.ask ? 'gossip' : 'open' } })
    }
    return route.fulfill({ json: { gameId: GAME, state, home: 'hi', learn: 'kn' } })
  })
  await page.route('**/api/day**', (route) => route.fulfill({ json: day }))
  await page.route('**/api/turn', async (route) => {
    const body = route.request().postDataBuffer()?.toString('latin1') ?? ''
    const field = (name: string) => body.match(new RegExp(`name="${name}"\\r\\n\\r\\n([^\\r]*)`))?.[1]
    const phraseId = field('phraseId')
    const usedHelp = Boolean(phraseId) || field('helped') !== 'false'
    requests.push({ spoken: body.includes('name="clip"'), helped: usedHelp, phraseId, turnKey: field('turnKey') })
    const failure = failures.shift()
    if (failure) return route.fulfill({ status: failure.status, json: { error: failure.error } })

    const kinds = { ate: 'warmth', less: 'counter', ok_give: 'accept', fresh: 'probe' } as const
    const move: Said = phraseId ? { kind: kinds[phraseId as keyof typeof kinds], phraseId } : says.shift()!
    const next = applyMove(state, move)
    state = next.state
    helped ||= usedHelp
    if (state.status === 'deal') day[state.stall] = { asked: state.ask, paid: state.paid!, helped }
    await route.fulfill({
      json: { heard: '...', state, line: next.line, phraseId: move.phraseId, wrongLanguage: false },
    })
  })
  return { requests, failures, day }
}
