import { expect, test, vi } from 'vitest'
import { finishGoogle } from './google'

const steps = (more = {}) => ({
  exchange: vi.fn(async () => true),
  guestToken: vi.fn(async () => 'guest-token'),
  signIn: vi.fn(async () => 'https://accounts.example/again'),
  ...more,
})
const run = (query: string, s = steps()) => finishGoogle(new URLSearchParams(query), s)

test('a new account goes to its khata', async () => {
  const s = steps()
  expect(await run('code=abc', s)).toEqual({ to: '/khata' })
  expect(s.exchange).toHaveBeenCalledWith('abc')
})

test('a Google account that already has a khata is signed in to, holding on to the guest', async () => {
  expect(await run('error=server_error&error_code=identity_already_exists')).toEqual({
    to: 'https://accounts.example/again',
    guest: 'guest-token',
  })
})

test.each([
  ['the player closes Google', 'error=access_denied', steps()],
  ['the code has expired', 'code=old', steps({ exchange: async () => false })],
  ['nothing comes back', '', steps()],
  ['the second sign-in cannot start', 'error_code=identity_already_exists', steps({ signIn: async () => null })],
])('goes back to sign-up when %s', async (_, query, s) => {
  expect(await run(query, s)).toEqual({ to: '/signup?problem=google' })
})
