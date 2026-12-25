import { cardImage } from '@/art/cardImage'
import { CARD_SIZES } from '@/art/ShareCard'
import { findChallenge } from '@/data/challenges'

export const alt = 'A tomato with a sticker showing how much was saved by haggling'
export const size = CARD_SIZES.wide
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  return cardImage('wide', await findChallenge((await params).code))
}
