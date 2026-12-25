import { cardImage } from '@/art/cardImage'
import { findChallenge } from '@/data/challenges'

export async function GET(_: Request, { params }: RouteContext<'/c/[code]/card'>) {
  const challenge = await findChallenge((await params).code)
  return challenge ? cardImage('tall', challenge) : new Response(null, { status: 404 })
}
