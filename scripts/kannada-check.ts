import { writeFileSync } from 'node:fs'
import { homePack, learnPack } from '../src/content'
import { LINE_IDS } from '../src/engine/types'

// Writes docs/kannada-check.md, the sheet a native speaker fills in. Run it again after changing the Kannada.
const kn = learnPack('kn')
const hi = homePack('hi')
const row = (kannada: string, hindi: string) => `| ${kannada} | ${hindi} | |`
const table = (title: string, rows: string[]) =>
  [`## ${title}`, '', '| Kannada | Hindi meaning | Better way to say it |', '| --- | --- | --- |', ...rows, ''].join(
    '\n',
  )

const sheet = [
  '# Kannada check',
  '',
  'This is for someone who grew up speaking Kannada. The game is set in a Bengaluru vegetable market, so it should sound the way people really talk there, not like a textbook.',
  '',
  'Leave the last column empty if a line sounds right. `{price}` is replaced by a number.',
  '',
  table(
    'What the player learns to say',
    kn.phrases.map((p) => row(p.text, hi.meanings[p.id])),
  ),
  table(
    'Manju anna, tomatoes, in a hurry to get home before the rain',
    LINE_IDS.map((id) => row(kn.seller.morning[id], hi.seller.morning[id])),
  ),
  table(
    'Lakshmi akka, bananas that will not last until tomorrow',
    LINE_IDS.map((id) => row(kn.seller.noon[id], hi.seller.noon[id])),
  ),
  table('Lakshmi akka, when Manju has told her you overpaid', [row(kn.gossip, hi.gossip)]),
  table(
    'Prices',
    Object.keys(kn.numbers).map((n) => row(kn.numbers[n], `${hi.numbers[n]} (${n})`)),
  ),
].join('\n')

writeFileSync('docs/kannada-check.md', sheet)
