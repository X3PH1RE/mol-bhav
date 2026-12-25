import type { NextRequest } from 'next/server'
import { DEFAULT_PAIR } from '@/data/languages'
import { accounts, currentPlayer, currentSession, games } from '@/data/server'
import { isLang } from '@/voice/lang'

export async function GET(request: NextRequest) {
  const session = await currentSession()
  if (!session) return Response.json({ error: 'signed_out' }, { status: 401 })

  // Without a language, this is a device that has not been used before, so open it in the ones they last played.
  const asked = request.nextUrl.searchParams.get('learn')
  const pair = asked ? undefined : ((await games().readPair(session.id)) ?? DEFAULT_PAIR)
  const learn = pair?.learn ?? asked
  if (!isLang(learn)) return Response.json({ error: 'bad_request' }, { status: 400 })
  const khata = await games().readKhata(session.id, learn)
  return Response.json({ ...khata, pair, guest: session.guest, name: session.name })
}

/** Deletes the player's account. The database removes everything that belongs to it. */
export async function DELETE() {
  const player = await currentPlayer()
  if (!player) return Response.json({ error: 'signed_out' }, { status: 401 })
  await accounts.remove(player)
  return new Response(null, { status: 204 })
}
