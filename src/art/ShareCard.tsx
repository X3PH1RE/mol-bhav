import { STALLS } from '@/engine/stalls'
import type { Challenge } from '@/data/challenge'
import type { Lang } from '@/voice/lang'
import lettering from './lettering.json'
import { BigTomato, StickerFace } from './Sticker'

type Outline = [path: string, width: number]
type Weight = 'bold' | 'medium'
/** A word, or the name of a language in its own script. */
type Word = string | { lang: Lang }

export const CARD_SIZES = {
  /** Link previews. */
  wide: { width: 1200, height: 630 },
  /** Posts and messages. */
  tall: { width: 1080, height: 1350 },
}
export type CardShape = keyof typeof CARD_SIZES

const outlines = (word: Word, weight: Weight): Outline[] =>
  typeof word === 'string'
    ? Array.from(word, (letter) => (lettering[weight] as unknown as Record<string, Outline>)[letter])
    : [lettering.names[word.lang] as Outline]

const widthOf = (word: Word, weight: Weight) => outlines(word, weight).reduce((sum, [, width]) => sum + width, 0)

/** Splits words into lines no wider than `room`, measured at 100 units to the em. */
function wrap(words: Word[], weight: Weight, room: number) {
  const space = widthOf(' ', weight)
  const lines: Word[][] = [[]]
  let used = 0
  for (const word of words) {
    const width = widthOf(word, weight)
    if (used > 0 && used + space + width > room) {
      lines.push([])
      used = 0
    }
    lines.at(-1)!.push(word)
    used += width + (used > 0 ? space : 0)
  }
  return lines
}

type LineProps = { words: Word[]; x?: number; y: number; size: number; fill: string; weight?: Weight; middle?: boolean }

/** One line of lettering, drawn as outlines because the image has no fonts. */
function Line({ words, x = 0, y, size, fill, weight = 'bold', middle }: LineProps) {
  const letters = words.flatMap((word, i) => [...(i ? outlines(' ', weight) : []), ...outlines(word, weight)])
  const placed = letters.map(([path], i) => ({
    path,
    at: letters.slice(0, i).reduce((sum, [, width]) => sum + width, 0),
  }))
  const width = letters.reduce((sum, [, each]) => sum + each, 0)
  const scale = size / 100
  return (
    <g transform={`translate(${middle ? x - (width * scale) / 2 : x} ${y}) scale(${scale})`} fill={fill}>
      {placed.map(({ path, at }, i) => (
        <path key={i} d={path} transform={`translate(${at} 0)`} />
      ))}
    </g>
  )
}

const LAYOUTS = {
  wide: {
    awning: 1.25,
    stage: { x: 0, y: 100, width: 640, height: 530 },
    tomato: { x: 40, y: 125, scale: 1.45 },
    panel: { x: 590, y: 0, width: 610, height: 630 },
    words: { x: 640, y: 200, room: 500, big: 76, small: 36 },
  },
  tall: {
    awning: 1.8,
    stage: { x: 0, y: 160, width: 1080, height: 840 },
    tomato: { x: 162, y: 205, scale: 2.1 },
    panel: { x: 0, y: 950, width: 1080, height: 400 },
    words: { x: 64, y: 1060, room: 952, big: 82, small: 50 },
  },
}

type Props = { shape: CardShape; challenge: Challenge | null; art: { awning: string; stage: string } }

const place = (svg: string, box: string) => ({ __html: svg.replace(/<svg [^>]*?(?=viewBox)/, `<svg ${box} `) })

/** The picture a player shows off. Without a challenge it introduces the game. */
export function ShareCard({ shape, challenge, art }: Props) {
  const { width, height } = CARD_SIZES[shape]
  const { awning, stage, tomato, panel, words } = LAYOUTS[shape]
  const usual = challenge && STALLS[challenge.stall].ask
  const headline: Word[] = challenge
    ? ['I', 'haggled', 'in', { lang: challenge.lang }, 'and', 'paid', `₹${challenge.paid},`, 'not', `₹${usual}`]
    : 'Learn a new Indian language by haggling, out loud'.split(' ')
  const invitation = challenge
    ? ['Same seller, same secret.', 'Can you beat me?']
    : ['Aunty whispers. You bargain.', 'The price drops.']
  const size = challenge ? words.big : words.big * 0.87
  const big = wrap(headline, 'bold', (words.room / size) * 100)
  const small = shape === 'wide' ? invitation : [invitation.join(' ')]
  const smallFrom = words.y + (big.length - 1) * size * 1.12 + words.small * 1.75
  const stripe = 80 * awning

  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <rect width={width} height={height} fill="#FFC22E" />
      <g
        dangerouslySetInnerHTML={place(
          art.stage,
          `x="${stage.x}" y="${stage.y}" width="${stage.width}" height="${stage.height}"`,
        )}
      />
      {Array.from({ length: Math.ceil(width / stripe) }, (_, i) => (
        <g
          key={i}
          dangerouslySetInnerHTML={place(
            art.awning,
            `x="${i * stripe}" y="0" width="${stripe}" height="${92 * awning}"`,
          )}
        />
      ))}
      <g transform={`translate(${tomato.x} ${tomato.y}) scale(${tomato.scale})`}>
        <BigTomato>
          {challenge && usual && (
            <StickerFace>
              <Line words={['Mol', 'Bhav']} y={-36} size={19} fill="#FFFFFF" middle />
              <Line words={[`₹${usual - challenge.paid}`]} y={22} size={54} fill="#FFC22E" middle />
              <Line words={['saved', 'in', { lang: challenge.lang }]} y={56} size={18} fill="#FFFFFF" middle />
            </StickerFace>
          )}
        </BigTomato>
      </g>
      <rect {...panel} fill="#FFFFFF" />
      {shape === 'wide' && <Line words={['Mol', 'Bhav']} x={words.x} y={98} size={40} fill="#D9311F" />}
      {big.map((line, i) => (
        <Line key={i} words={line} x={words.x} y={words.y + i * size * 1.12} size={size} fill="#2B1540" />
      ))}
      {small.map((line, i) => (
        <Line
          key={i}
          words={line.split(' ')}
          x={words.x}
          y={smallFrom + i * words.small * 1.25}
          size={words.small}
          fill="#4A2A6B"
          weight="medium"
        />
      ))}
    </svg>
  )
}
