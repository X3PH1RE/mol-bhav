import { writeFileSync } from 'node:fs'
import { homePack, pack, soundGuide } from '../src/content'
import { LAST_KILO_LINES, LINE_IDS, SELL_LINES } from '../src/engine/types'
import { LANGS, type Lang } from '../src/voice/lang'
import { englishName } from '../src/voice/names'

// Writes docs/<language>-check.md, the sheets native speakers fill in. Run it again after changing any language.
function sheet(lang: Lang) {
  const language = englishName(lang)
  const other = lang === 'en' ? 'hi' : 'en'
  const it = pack(lang)
  const meaning = pack(other)
  const table = (title: string, rows: string[][]) => {
    const [first] = rows
    const names = [
      language,
      ...(first.length === 3 ? ['How we tell learners to say it'] : []),
      `${englishName(other)} meaning`,
    ]
    const line = (cells: string[]) => `| ${cells.join(' | ')} |`
    return [
      `## ${title}`,
      '',
      line([...names, 'Better way to say it']),
      line([...names, ''].map(() => '---')),
      ...rows.map((cells) => line([...cells, ''])),
      '',
    ].join('\n')
  }
  const lines = (stall: 'morning' | 'noon') =>
    LINE_IDS.map((id) => [it.seller[stall][id], homePack(other).seller[stall][id]])
  const learned = it.phrases.filter((p) => p.sound)
  const offers = it.phrases.filter((p) => !p.sound)
  const means = (id: string) => [...meaning.phrases, ...meaning.selling].find((p) => p.id === id)!.text

  return [
    `# ${language} check`,
    '',
    `This is for someone who grew up speaking ${language}. The game is set in a vegetable market, so it should sound the way people really talk there, not like a textbook.`,
    '',
    'Leave the last column empty if a line sounds right. `{price}` is replaced by a number.',
    '',
    table(
      'What the player learns to say',
      learned.map((p) => [p.text, soundGuide(p, other)!, means(p.id)]),
    ),
    table(
      'What the player can offer',
      offers.map((p) => [p.text, means(p.id)]),
    ),
    table('Manju, a man who sells tomatoes and is in a hurry to get home before the rain', lines('morning')),
    table('Lakshmi, a woman who sells bananas that will not last until tomorrow', lines('noon')),
    table(
      'What the player learns to say in the afternoon, when they sell tomatoes to a woman',
      it.selling.filter((p) => p.sound).map((p) => [p.text, soundGuide(p, other)!, means(p.id)]),
    ),
    table(
      'Prices the player can ask for',
      it.selling.filter((p) => !p.sound).map((p) => [p.text, means(p.id)]),
    ),
    table(
      'The customer in the afternoon, a woman with guests coming tonight',
      SELL_LINES.map((id) => [it.sell[id], id === 'nudge' ? meaning.inOurLanguage : meaning.sell[id]]),
    ),
    table(
      'Closing time: one kilo of tomatoes left, and another customer, a woman, wants it too',
      LAST_KILO_LINES.map((id) => [
        `${id === 'rival_bids' ? 'Customer' : 'Manju'}: ${it.lastKilo[id]}`,
        meaning.lastKilo[id],
      ]),
    ),
    table('Lakshmi, when Manju has told her you overpaid', [[it.gossip, meaning.gossip]]),
    table(
      'Aunty, whispering advice in your ear',
      Object.keys(it.aunty).map((id) => [it.aunty[id], meaning.aunty[id]]),
    ),
    table('What a seller means when you speak the wrong language', [[it.inOurLanguage, meaning.inOurLanguage]]),
    table(
      'Prices',
      Object.keys(it.numbers).map((n) => [it.numbers[n], `${meaning.numbers[n]} (${n})`]),
    ),
  ].join('\n')
}

for (const lang of LANGS) writeFileSync(`docs/${englishName(lang).toLowerCase()}-check.md`, sheet(lang))
