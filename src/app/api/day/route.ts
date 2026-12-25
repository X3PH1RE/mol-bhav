import type { NextRequest } from 'next/server'
import { currentSession, games } from '@/data/server'
import { isLang } from '@/voice/lang'

export async function GET(request: NextRequest) {
  const session = await currentSession()
  if (!session) return Response.json({ error: 'signed_out' }, { status: 401 })

  const learn = request.nextUrl.searchParams.get('learn')
  if (!isLang(learn)) return Response.json({ error: 'bad_request' }, { status: 400 })
  return Response.json({ ...(await games().readDay(session.id, learn)), guest: session.guest })
}
