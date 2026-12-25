import { browserAuth, ensurePlayer, forgetPlayer } from './browser'
import { GUEST_COOKIE, GUEST_COOKIE_AGE } from './guest'

/** Whether the emailed code opens a new khata for this guest, or one that already exists. */
export type CodeFor = 'new' | 'existing'

const PROBLEMS: Record<string, string> = {
  over_email_send_rate_limit: 'Too many codes sent just now. Wait a minute and try again.',
  over_request_rate_limit: 'Too many tries just now. Wait a minute and try again.',
  otp_expired: 'That code is wrong or too old. Check it, or send a new one.',
  email_address_invalid: 'That email address does not look right. Check it and try again.',
  validation_failed: 'That email address does not look right. Check it and try again.',
}
export const OFFLINE = 'That did not go through. Check your connection and try again.'

/** What went wrong, in words the player can act on. */
export class AccountProblem extends Error {}

function check(error: { code?: string } | null) {
  if (error) throw new AccountProblem(PROBLEMS[error.code ?? ''] ?? OFFLINE)
}

/** Leaves for Google. The player comes back through /auth/callback. */
export async function continueWithGoogle() {
  await ensurePlayer()
  const redirectTo = `${location.origin}/auth/callback`
  check((await browserAuth().linkIdentity({ provider: 'google', options: { redirectTo } })).error)
}

export async function sendCode(email: string): Promise<CodeFor> {
  await ensurePlayer()
  const { error } = await browserAuth().updateUser({ email })
  if (error?.code !== 'email_exists') {
    check(error)
    return 'new'
  }
  check((await browserAuth().signInWithOtp({ email, options: { shouldCreateUser: false } })).error)
  return 'existing'
}

export async function enterCode(email: string, token: string, codeFor: CodeFor) {
  const auth = browserAuth()
  if (codeFor === 'new') return check((await auth.verifyOtp({ email, token, type: 'email_change' })).error)

  const guest = (await auth.getSession()).data.session?.access_token
  // Set first, so closing the page as the code goes through cannot lose the guest.
  const secure = location.protocol === 'https:' ? '; secure' : ''
  if (guest) document.cookie = `${GUEST_COOKIE}=${guest}; path=/; max-age=${GUEST_COOKIE_AGE}; samesite=lax${secure}`
  check((await auth.verifyOtp({ email, token, type: 'email' })).error)
}

export async function signOut() {
  await browserAuth().signOut({ scope: 'local' })
  forgetPlayer()
}
