import type { Rpc } from './games'

export type Accounts = {
  /** Null if there is no such player. */
  isGuest: (id: string) => Promise<boolean | null>
  remove: (id: string) => Promise<void>
}

/**
 * Moves a guest's progress to an account, then removes the empty guest. Safe to repeat.
 * Callers must check that the player holds both sessions.
 */
export async function mergeGuest(rpc: Rpc, accounts: Accounts, guestId: string, accountId: string) {
  // Signing up keeps the guest's id, so an old guest token may now belong to a real account.
  if (guestId === accountId || !(await accounts.isGuest(guestId))) return
  await rpc('merge_guest', { p_guest: guestId, p_account: accountId })
  await accounts.remove(guestId)
}

type Claims = {
  data: { claims: { sub: string } } | null
  error: { status?: number } | null
}
type Auth = { getClaims: (token: string, options: { allowExpired: boolean }) => Promise<Claims> }

/** What Supabase answers for a token that is forged, or whose session has gone. */
const NOT_GENUINE = [400, 403]

/**
 * The player a token was issued to, or null if it is not genuine. An expired one still proves who they were.
 * Throws if Supabase could not tell, so that nobody loses their progress to a bad connection.
 */
export async function tokenOwner(auth: Auth, token: string) {
  const { data, error } = await auth.getClaims(token, { allowExpired: true })
  if (data) return data.claims.sub
  if (error && !NOT_GENUINE.includes(error.status ?? 0)) throw new Error('Could not check a token', { cause: error })
  return null
}

export type Session = { id: string; guest: boolean; name: string | null }

type Deps = {
  rpc: Rpc
  accounts: Accounts
  /** The player a session token was issued to, or null if the token is not genuine. */
  whoIs: (token: string) => Promise<string | null>
}

/** Merges only for a player who is signed in to the account and still holds the guest's own token. */
export async function mergeSessions({ rpc, accounts, whoIs }: Deps, account: Session | null, guestToken?: string) {
  if (!account) return 'signed_out'
  if (account.guest) return 'still_guest'
  const guestId = guestToken ? await whoIs(guestToken) : null
  if (!guestId) return 'nothing'
  await mergeGuest(rpc, accounts, guestId, account.id)
  return 'merged'
}
