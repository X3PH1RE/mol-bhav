import { createBrowserClient } from '@supabase/ssr'

let signingIn: Promise<void> | undefined

async function signIn() {
  const client = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  )
  const { data } = await client.auth.getSession()
  if (data.session) return
  const { error } = await client.auth.signInAnonymously()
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

/** Forgets the check above, for when the server says the session has gone. */
export function recheckPlayer() {
  signingIn = undefined
  return ensurePlayer()
}
