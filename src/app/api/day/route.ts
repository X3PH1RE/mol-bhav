import type { NextRequest } from 'next/server'
import { hasLessons } from '@/content'
import { currentSession, games } from '@/data/server'

export async function GET(request: NextRequest) {
  const session = await currentSession()
  if (!session) return Response.json({ error: 'signed_out' }, { status: 401 })

  const learn = request.nextUrl.searchParams.get('learn')
  if (!hasLessons(learn)) return Response.json({ error: 'bad_request' }, { status: 400 })
  return Response.json({ ...(await games().readDay(session.id, learn)), guest: session.guest })
}
