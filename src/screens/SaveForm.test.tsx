import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, test, vi } from 'vitest'
import { SaveForm } from './SaveForm'

vi.mock('next/navigation', () => ({ useRouter: () => ({}) }))
afterEach(() => vi.unstubAllEnvs())

test('email codes are only offered once they can reach people', () => {
  vi.stubEnv('NEXT_PUBLIC_EMAIL_CODES', '')
  expect(renderToStaticMarkup(<SaveForm />)).toContain('Continue with Google')
  expect(renderToStaticMarkup(<SaveForm />)).not.toContain('email')
  vi.stubEnv('NEXT_PUBLIC_EMAIL_CODES', 'on')
  expect(renderToStaticMarkup(<SaveForm />)).toContain('Or use your email')
})
