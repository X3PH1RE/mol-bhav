import 'server-only'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import type { Challenge } from '@/data/challenge'
import { CARD_SIZES, ShareCard, type CardShape } from './ShareCard'

const drawing = (name: string) => readFile(join(process.cwd(), 'public/art', name), 'utf8')

/** The share card as a PNG. */
export async function cardImage(shape: CardShape, challenge: Challenge | null) {
  // Next.js does not allow a plain import of this in the app folder.
  const { renderToStaticMarkup } = await import('react-dom/server')
  const [awning, stage] = await Promise.all([drawing('awning.svg'), drawing('stage.svg')])
  const svg = renderToStaticMarkup(<ShareCard shape={shape} challenge={challenge} art={{ awning, stage }} />)
  const { width, height } = CARD_SIZES[shape]
  const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
  // eslint-disable-next-line @next/next/no-img-element -- This is drawn into the PNG, not shown on a page.
  return new ImageResponse(<img src={src} alt="" width={width} height={height} />, { width, height })
}
