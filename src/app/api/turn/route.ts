import type { NextRequest } from 'next/server'
import { currentPlayer, games } from '@/data/server'
import { isLang } from '@/voice/lang'
import { sarvamWhenNeeded } from '@/voice/sarvam'
import { isUuid } from '../checks'
import { playTurn } from './turn'

/** Eight seconds of speech is well under this. */
const MAX_CLIP_BYTES = 1_000_000

export async function POST(request: NextRequest) {
  const player = await currentPlayer()
  if (!player) return Response.json({ error: 'signed_out' }, { status: 401 })

  const form = await request.formData().catch(() => null)
  const gameId = form?.get('gameId')
  const turnKey = form?.get('turnKey')
  const clip = form?.get('clip')
  const phraseId = form?.get('phraseId')
  const home = form?.get('home')
  const hasClip = clip instanceof Blob
  if (
    !isUuid(gameId) ||
    !isUuid(turnKey) ||
    hasClip === (typeof phraseId === 'string') ||
    (hasClip && clip.size > MAX_CLIP_BYTES)
  ) {
    return Response.json({ error: 'bad_request' }, { status: 400 })
  }

  const { status, body } = await playTurn({ store: games(), sarvam: sarvamWhenNeeded() }, player, {
    gameId,
    turnKey,
    clip: hasClip ? clip : undefined,
    clipMs: Number(form?.get('clipMs')),
    phraseId: typeof phraseId === 'string' ? phraseId : undefined,
    home: isLang(home) ? home : 'en',
    helped: form?.get('helped') !== 'false',
  })
  return Response.json(body, { status })
}
