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
