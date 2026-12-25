import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { gameStore, type Rpc } from './games'
import type { Accounts, Session } from './merge'

function need(name: string, value: string | undefined) {
  if (!value) throw new Error(`${name} is missing. Add it to .env.local.`)
  return value
}

// Next.js only fills in NEXT_PUBLIC_ variables that are written out in full.
const url = () => need('NEXT_PUBLIC_SUPABASE_URL', process.env.NEXT_PUBLIC_SUPABASE_URL)
const publishableKey = () =>
  need('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)

/** Supabase as the player making this request. */
export async function sessionClient() {
  const jar = await cookies()
  return createServerClient(url(), publishableKey(), {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (updated) => updated.forEach(({ name, value, options }) => jar.set(name, value, options)),
    },
  })
}

/** The player making this request, or null if they have no session. */
export async function currentSession(): Promise<Session | null> {
  const { data } = await (await sessionClient()).auth.getClaims()
  if (!data) return null
  const { sub, is_anonymous, user_metadata } = data.claims
  const name = user_metadata?.full_name
  return { id: sub, guest: is_anonymous === true, name: typeof name === 'string' ? name : null }
}

export const currentPlayer = async () => (await currentSession())?.id ?? null

/** Uses the secret key, so callers must check who the player is first. */
let admin: SupabaseClient | undefined
const adminClient = () =>
  (admin ??= createClient(url(), need('SUPABASE_SECRET_KEY', process.env.SUPABASE_SECRET_KEY), {
    auth: { persistSession: false, autoRefreshToken: false },
  }))

export function serverRpc(): Rpc {
  return async <T>(name: string, args: Record<string, unknown>) => {
    const { data, error } = await adminClient().rpc(name, args)
    if (error) throw new Error(`Database function ${name} failed: ${error.code}`)
    return data as T
  }
}

/** Checks the token's signature and expiry. */
export async function whoIs(token: string) {
  const { data } = await adminClient().auth.getClaims(token)
  return data?.claims.sub ?? null
}

const NOT_FOUND = 404

export const accounts: Accounts = {
  isGuest: async (id) => {
    const { data, error } = await adminClient().auth.admin.getUserById(id)
    if (error?.status === NOT_FOUND) return null
    if (error) throw new Error(`Could not look up a player: ${error.code}`)
    return data.user!.is_anonymous === true
  },
  remove: async (id) => {
    const { error } = await adminClient().auth.admin.deleteUser(id)
    if (error && error.status !== NOT_FOUND) throw new Error(`Could not delete a player: ${error.code}`)
  },
}

let store: ReturnType<typeof gameStore> | undefined
export const games = () => (store ??= gameStore(serverRpc()))
