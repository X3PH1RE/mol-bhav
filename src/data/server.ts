import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { gameStore, type Rpc } from './games'

function need(name: string, value: string | undefined) {
  if (!value) throw new Error(`${name} is missing. Add it to .env.local.`)
  return value
}

// Next.js only fills in NEXT_PUBLIC_ variables that are written out in full.
const url = () => need('NEXT_PUBLIC_SUPABASE_URL', process.env.NEXT_PUBLIC_SUPABASE_URL)
const publishableKey = () =>
  need('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)

/** The id of the player making this request, or null if they have no session. */
export async function currentPlayer() {
  const jar = await cookies()
  const client = createServerClient(url(), publishableKey(), {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (updated) => updated.forEach(({ name, value, options }) => jar.set(name, value, options)),
    },
  })
  const { data } = await client.auth.getClaims()
  return data?.claims.sub ?? null
}

/** Uses the secret key, so callers must check who the player is first. */
function serverRpc(): Rpc {
  const client = createClient(url(), need('SUPABASE_SECRET_KEY', process.env.SUPABASE_SECRET_KEY), {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return async <T>(name: string, args: Record<string, unknown>) => {
    const { data, error } = await client.rpc(name, args)
    if (error) throw new Error(`Database function ${name} failed: ${error.code}`)
    return data as T
  }
}

let store: ReturnType<typeof gameStore> | undefined
export const games = () => (store ??= gameStore(serverRpc()))
