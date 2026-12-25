import { createBrowserClient } from '@supabase/ssr'

let signingIn: Promise<void> | undefined

/** Supabase keeps one client per page, so this is cheap to call. */
export const browserAuth = () =>
  createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!).auth

async function signIn() {
  const auth = browserAuth()
  const { data } = await auth.getSession()
  if (data.session) return
  const { error } = await auth.signInAnonymously()
  if (error) throw error
}

/** Gives a new player a guest account, so their progress is saved from the first tap. Safe to call often. */
export function ensurePlayer(): Promise<void> {
  signingIn ??= signIn().catch((error) => {
    signingIn = undefined
    throw error
  })
  return signingIn
}

/** Forgets the check above, for when the session has gone. */
export function forgetPlayer() {
  signingIn = undefined
}

export function recheckPlayer() {
  forgetPlayer()
  return ensurePlayer()
}
