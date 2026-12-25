import type { NextRequest } from 'next/server'
import { hasLessons } from '@/content'
import { currentPlayer, games } from '@/data/server'
import { shareBest } from './challenge'

export async function POST(request: NextRequest) {
  const player = await currentPlayer()
  if (!player) return Response.json({ error: 'signed_out' }, { status: 401 })

  const { learn } = (await request.json().catch(() => null)) ?? {}
  if (!hasLessons(learn)) return Response.json({ error: 'bad_request' }, { status: 400 })
  const challenge = await shareBest(games(), player, learn)
  return challenge ? Response.json(challenge) : Response.json({ error: 'nothing_saved' }, { status: 404 })
}
