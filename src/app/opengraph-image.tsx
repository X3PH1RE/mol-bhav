import { cardImage } from '@/art/cardImage'
import { CARD_SIZES } from '@/art/ShareCard'

export const alt = 'Mol Bhav: learn a new Indian language by haggling, out loud'
export const size = CARD_SIZES.wide
export const contentType = 'image/png'

export default function Image() {
  return cardImage('wide', null)
}
