import type { LearnPack, Phrase } from './types'

const MAX_DIFFERENCE = 0.25

/** Zero-width joiners are invisible and vary between keyboards and speech engines. */
const clean = (text: string) =>
  text
    .normalize('NFC')
    .replace(/[\u200b-\u200d]/g, '')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim()
    .toLowerCase()

function editDistance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    row = next
  }
  return row[b.length]
}

/** Agreeing to pay must match exactly: "forty" and "forty-five" are two letters apart. */
const costsMoney = (phrase: Phrase) => phrase.kind === 'offer' || phrase.kind === 'accept'

/** Recognises a phrase without calling the model. Null means the model has to decide. */
export function matchPhrase(heard: string, pack: Pick<LearnPack, 'phrases'>): Phrase | null {
  const said = clean(heard)
  if (!said) return null

  let best: Phrase | null = null
  let bestDifference = Infinity
  for (const phrase of pack.phrases) {
    const limit = costsMoney(phrase) ? 0 : MAX_DIFFERENCE
    for (const text of [phrase.text, ...phrase.variants].map(clean)) {
      const difference = editDistance(said, text) / Math.max(said.length, text.length)
      if (difference <= limit && difference < bestDifference) {
        best = phrase
        bestDifference = difference
      }
    }
  }
  return best
}
