import type { Page } from '@playwright/test'
import { applyMove, startHaggle } from '../src/engine/haggle'
import { STALLS } from '../src/engine/stalls'
import type { Move } from '../src/engine/types'

const GAME = '11111111-1111-4111-8111-111111111111'
const b64 = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')
const user = { id: '22222222-2222-4222-8222-222222222222', aud: 'authenticated', is_anonymous: true }
const token = [b64({ alg: 'HS256', typ: 'JWT' }), b64({ sub: user.id, exp: 4102444800 }), 'x'].join('.')

type Said = Move & { phraseId?: string }

/** Stands in for Supabase and our two routes. The haggling itself is the real engine. */
export async function openMarket(page: Page, says: Said[] = []) {
  let state = startHaggle(STALLS.morning)
  const requests: { spoken: boolean; phraseId?: string; turnKey?: string }[] = []
  const failures: { status: number; error: string }[] = []

  await page.route('http://supabase.test/**', (route) =>
    route.fulfill({
      headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
      json: { access_token: token, refresh_token: 'r', token_type: 'bearer', expires_in: 3600, user },
    }),
  )
  await page.route('**/api/game**', (route) => {
    if (route.request().method() === 'POST') {
      state = startHaggle(STALLS.morning)
      return route.fulfill({ json: { gameId: GAME, state, line: 'open' } })
    }
    return route.fulfill({ json: { gameId: GAME, state, home: 'hi', learn: 'kn' } })
  })
  await page.route('**/api/turn', async (route) => {
    const body = route.request().postDataBuffer()?.toString('latin1') ?? ''
    const field = (name: string) => body.match(new RegExp(`name="${name}"\\r\\n\\r\\n([^\\r]*)`))?.[1]
    const phraseId = field('phraseId')
    requests.push({ spoken: body.includes('name="clip"'), phraseId, turnKey: field('turnKey') })
    const failure = failures.shift()
    if (failure) return route.fulfill({ status: failure.status, json: { error: failure.error } })

    const kinds = { ate: 'warmth', less: 'counter', ok_give: 'accept' } as const
    const move: Said = phraseId ? { kind: kinds[phraseId as keyof typeof kinds], phraseId } : says.shift()!
    const next = applyMove(state, move)
    state = next.state
    await route.fulfill({
      json: { heard: '...', state, line: next.line, phraseId: move.phraseId, wrongLanguage: false },
    })
  })
  return { requests, failures }
}
