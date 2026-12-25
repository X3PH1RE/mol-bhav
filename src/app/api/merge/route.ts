import { cookies } from 'next/headers'
import { GUEST_COOKIE } from '@/data/guest'
import { mergeSessions } from '@/data/merge'
import { accounts, currentSession, serverRpc, whoIs } from '@/data/server'

const STATUS = { signed_out: 401, still_guest: 403, nothing: 200, merged: 200 }

export async function POST() {
  const jar = await cookies()
  const deps = { rpc: serverRpc(), accounts, whoIs }
  const outcome = await mergeSessions(deps, await currentSession(), jar.get(GUEST_COOKIE)?.value)
  if (STATUS[outcome] === 200) jar.delete(GUEST_COOKIE)
  return Response.json({ outcome }, { status: STATUS[outcome] })
}
