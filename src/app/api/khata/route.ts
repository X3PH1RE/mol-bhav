import type { NextRequest } from 'next/server'
import { hasLessons } from '@/content'
import { accounts, currentPlayer, currentSession, games } from '@/data/server'

export async function GET(request: NextRequest) {
  const session = await currentSession()
  if (!session) return Response.json({ error: 'signed_out' }, { status: 401 })

  const learn = request.nextUrl.searchParams.get('learn')
  if (!hasLessons(learn)) return Response.json({ error: 'bad_request' }, { status: 400 })
  const khata = await games().readKhata(session.id, learn)
  return Response.json({ ...khata, guest: session.guest, name: session.name })
}

/** Deletes the player's account. The database removes everything that belongs to it. */
export async function DELETE() {
  const player = await currentPlayer()
  if (!player) return Response.json({ error: 'signed_out' }, { status: 401 })
  await accounts.remove(player)
  return new Response(null, { status: 204 })
}
