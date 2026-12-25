/** Times one real turn. Needs SARVAM_API_KEY in .env.local. Uses about 3 credits. */
import { mkdir, writeFile } from 'node:fs/promises'
import { createSarvam, type JudgeModel } from '../src/voice/sarvam'

const ROUNDS = 10
const LINE = 'ಊಟ ಆಯ್ತಾ?'
const VOICES = [
  ['manju', 'ಕಿಲೋ ಎಂಬತ್ತು ರೂಪಾಯಿ!', 'kn', 'chetan_kn_conversation'],
  ['lakshmi', 'ಕಿಲೋ ಎಂಬತ್ತು ರೂಪಾಯಿ!', 'kn', 'sahana_kn_customer'],
  ['aunty', 'अभी पैसे की बात मत करो। पहले पूछो, खाना खाया?', 'hi', 'sarika_hi_conversation'],
] as const
const SCHEMA = {
  type: 'object',
  properties: { kind: { type: 'string', enum: ['warmth', 'counter', 'offtopic'] } },
  required: ['kind'],
  additionalProperties: false,
}

const sarvam = createSarvam({ apiKey: process.env.SARVAM_API_KEY })
const times: Record<string, number[]> = {}
const failures: Record<string, number> = {}

async function time(name: string, work: () => Promise<unknown>) {
  const start = performance.now()
  try {
    await work()
    ;(times[name] ??= []).push(performance.now() - start)
  } catch (error) {
    failures[name] = (failures[name] ?? 0) + 1
    console.error(`${name} failed:`, error instanceof Error ? error.message.split('\n')[0] : error)
  }
}

const judge = (model: JudgeModel) => async () => {
  const answer = await sarvam.askJson<{ kind: string }>(
    'You sort what a customer says to a vegetable seller. warmth: friendly small talk. counter: asks for a lower price. offtopic: anything else.',
    'ಅಣ್ಣ, ನಿಮ್ಮ ಮಕ್ಕಳು ಹೇಗಿದ್ದಾರೆ?',
    SCHEMA,
    model,
  )
  if (!answer.kind) throw new Error('no kind in the answer')
}

async function main() {
  await mkdir('scratch', { recursive: true })
  await Promise.all(
    VOICES.map(async ([name, text, lang, voice]) => {
      const audio = await new Response(await sarvam.speak(text, lang, voice)).arrayBuffer()
      await writeFile(`scratch/${name}.mp3`, Buffer.from(audio))
    }),
  )
  const clip = await new Response(await sarvam.speak(LINE, 'kn', 'chetan_kn_conversation')).blob()
  const heard = await sarvam.transcribe(clip, 'kn', [LINE])
  console.log(`Said "${LINE}", heard "${heard}"`)

  for (let round = 0; round < ROUNDS; round++) {
    await time('hear', () => sarvam.transcribe(clip, 'kn', [LINE]))
    await time('judge 105b', judge('sarvam-105b'))
    await time('judge 105b-conversations', judge('sarvam-105b-conversations'))
    await time('first sound', async () => {
      const reader = (await sarvam.speak('ಸರಿ ಸರಿ, ಐವತ್ತೈದು!', 'kn', 'chetan_kn_conversation')).getReader()
      await reader.read()
      await reader.cancel()
    })
  }

  console.table(
    Object.fromEntries(
      Object.entries(times).map(([name, list]) => {
        const sorted = list.toSorted((a, b) => a - b)
        const mid = sorted.length / 2
        const median = sorted.length % 2 ? sorted[Math.floor(mid)] : (sorted[mid - 1] + sorted[mid]) / 2
        return [
          name,
          { median_ms: Math.round(median), slowest_ms: Math.round(sorted.at(-1)!), failed: failures[name] ?? 0 },
        ]
      }),
    ),
  )
  console.log('Voice samples are in scratch/. Listen before recording the real lines.')
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
