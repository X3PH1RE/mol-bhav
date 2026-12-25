import type { NextRequest } from 'next/server'
import { hasLessons, hasTranslations } from '@/content'
import { currentPlayer, games } from '@/data/server'
import { STALLS } from '@/engine/stalls'
import type { StallId } from '@/engine/types'
import { isCode } from '../challenge/challenge'
import { isUuid } from '../checks'
import { openGame } from './game'

const refuse = (status: number, error: string) => Response.json({ error }, { status })

export async function POST(request: NextRequest) {
  const player = await currentPlayer()
  if (!player) return refuse(401, 'signed_out')

  const { stall, home, learn, code } = (await request.json().catch(() => null)) ?? {}
  const known = typeof stall === 'string' && Object.hasOwn(STALLS, stall)
  if (!known || !hasTranslations(home) || !hasLessons(learn) || home === learn) return refuse(400, 'bad_request')
  const challenge = isCode(code) ? await games().readChallenge(code) : null
  if (challenge?.lang === home) return refuse(400, 'bad_request')
  return Response.json(await openGame(games(), player, { stall: stall as StallId, home, learn }, challenge))
}

export async function GET(request: NextRequest) {
  const player = await currentPlayer()
  if (!player) return refuse(401, 'signed_out')

  const id = request.nextUrl.searchParams.get('id')
  const game = isUuid(id) ? await games().read(player, id) : null
  return game ? Response.json({ gameId: id, ...game }) : refuse(404, 'missing')
}
