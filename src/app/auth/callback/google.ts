type Steps = {
  /** Trades the code for a session. False if the code is no good. */
  exchange: (code: string) => Promise<boolean>
  guestToken: () => Promise<string | null>
  /** The address where an existing account signs in with Google, or null if that cannot start. */
  signIn: () => Promise<string | null>
}

/** Where to send a player coming back from Google, and the guest token to hold while they go round again. */
export async function finishGoogle(query: URLSearchParams, steps: Steps): Promise<{ to: string; guest?: string }> {
  const code = query.get('code')
  if (code && (await steps.exchange(code))) return { to: '/khata' }

  // This Google account already has a khata. Sign in to it, and merge the guest once we are there.
  if (query.get('error_code') === 'identity_already_exists') {
    const [guest, to] = [await steps.guestToken(), await steps.signIn()]
    if (to) return guest ? { to, guest } : { to }
  }
  return { to: '/signup?problem=google' }
}
