import type { GameState, LastKiloLine, LineId, PlaceId, SellLineId, SpokenLine, StallId } from '@/engine/types'
import type { Lang } from '@/voice/lang'
import bn from './packs/bn.json'
import en from './packs/en.json'
import gu from './packs/gu.json'
import hi from './packs/hi.json'
import kn from './packs/kn.json'
import ml from './packs/ml.json'
import mr from './packs/mr.json'
import od from './packs/od.json'
import pa from './packs/pa.json'
import ta from './packs/ta.json'
import te from './packs/te.json'
import { soundsLike } from './sounds'
import type { HomePack, LearnPack, Pack, PackFile, Phrase } from './types'

const OFFERS = [40, 45, 50, 55, 60, 65, 70]
const SELL_PRICES = [35, 40, 45, 50, 55, 60]

const priced = (id: string, template: string, amounts: number[], numbers: Pack['numbers']) =>
  amounts.map((amount): Phrase => {
    const say = (price: string) => template.replace('{price}', price)
    // Speech recognition often writes the number as digits.
    return { id: `${id}_${amount}`, text: say(numbers[amount]), kind: 'offer', amount, variants: [say(`${amount}`)] }
  })

function unpack({ offer, sellOffer, ...pack }: PackFile): Pack {
  return {
    ...pack,
    phrases: [...pack.phrases, ...(offer ? priced('offer', offer, OFFERS, pack.numbers) : [])],
    selling: [...pack.selling, ...priced('sell', sellOffer, SELL_PRICES, pack.numbers)],
  }
}

const FILES = { hi, en, kn, ta, te, ml, bn, mr, gu, pa, od } as unknown as Record<Lang, PackFile>
const PACKS = Object.fromEntries(Object.entries(FILES).map(([lang, file]) => [lang, unpack(file)])) as Record<
  Lang,
  Pack
>

export const pack = (lang: Lang): Pack => PACKS[lang]
export const learnPack = (lang: Lang): LearnPack => PACKS[lang]

const asHome = ({ inOurLanguage, phrases, selling, seller, sell, ...rest }: Pack): HomePack => ({
  ...rest,
  meanings: Object.fromEntries([...phrases, ...selling].map(({ id, text }) => [id, text])),
  seller: {
    morning: { ...seller.morning, nudge: inOurLanguage },
    noon: { ...seller.noon, nudge: inOurLanguage },
  },
  sell: { ...sell, nudge: inOurLanguage },
})
const HOMES = Object.fromEntries(Object.values(PACKS).map((each) => [each.lang, asHome(each)])) as Record<
  Lang,
  HomePack
>
export const homePack = (lang: Lang): HomePack => HOMES[lang]

/** What the player can say there. Selling and buying are kept apart, because "forty" means something else in each. */
export const phrasesAt = (pack: LearnPack, place: PlaceId) => (place === 'afternoon' ? pack.selling : pack.phrases)

type Prices = Pick<LearnPack | HomePack, 'numbers'>

export const withPrice = (pack: Prices, text: string, price: number) =>
  text.replace('{price}', pack.numbers[price] ?? String(price))

export const sellerLine = (pack: LearnPack | HomePack, stall: StallId, line: LineId, price: number) =>
  withPrice(pack, pack.seller[stall][line], price)

/** The opening line is `gossip` when the last seller has told this one that the player overpaid. */
export type Line = SpokenLine | 'gossip'

/** What is said at a stall, with the price that goes in it. At the last kilo that is the rival's bid. */
export function spokenLine(pack: LearnPack | HomePack, state: GameState, line: Line) {
  if (line === 'gossip') return withPrice(pack, pack.gossip, state.price)
  if (state.stall === 'afternoon') return withPrice(pack, pack.sell[line as SellLineId], state.price)
  if (state.stall !== 'evening') return sellerLine(pack, state.stall, line as LineId, state.price)
  if (line in pack.lastKilo) return withPrice(pack, pack.lastKilo[line as LastKiloLine], state.rivalBid)
  return sellerLine(pack, 'morning', line as LineId, state.price)
}

/** How to say a phrase, in letters the reader knows. Offers have none, because aunty never suggests one. */
export const soundGuide = ({ sound }: Phrase, to: Lang) => (sound ? soundsLike(sound, to) : undefined)
