/**
 * Records every line that is the same in every game, so playing them is instant and free.
 * Needs SARVAM_API_KEY in .env.local or .env. Only records what is new or changed.
 * Records every language, or only some: --lang=kn,hi
 * Add --dry to see the count and cost without recording.
 * Aunty speaks on Bulbul v4 Pro if it has her voice, and whispers in most languages. Add --pro to try again for voices it did not have before.
 */
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { homePack, learnPack } from '../src/content'
import { isLang, LANGS, type Lang } from '../src/voice/lang'
import { auntyClip, phraseClip, sellerRecordings } from '../src/voice/recordings'
import { createSarvam, type TtsModel } from '../src/voice/sarvam'
import { auntyVoice, auntyWhispers, clipVoice, sellerVoice } from '../src/voice/voices'

type Job = { clip: string; text: string; lang: Lang; voice: string; pro?: 'whisper' | 'talk' }

const AT_ONCE = 4
/** Sarvam allows 150 requests a minute. */
const GAP_MS = 450
const TRIES = 5
/** How Sarvam may refuse a voice that Pro does not have, or a key that it is not enabled for. */
const NOT_ENABLED = [400, 403, 404, 422]
const MANIFEST = 'public/audio/manifest.json'
/** Rupees per 1,000 characters. The Pro price is not published here, so the estimate is for Flash. */
const FLASH_PRICE = 2

const only = process.argv.find((arg) => arg.startsWith('--lang='))?.slice('--lang='.length)
const langs = only?.split(',') ?? LANGS
if (!langs.every(isLang)) throw new Error(`--lang takes any of ${LANGS.join(', ')}`)

const jobs = langs.flatMap((lang): Job[] => {
  const pack = learnPack(lang)
  return [
    ...Object.entries(sellerRecordings(pack)).map(([clip, text]) => ({
      clip,
      text,
      lang,
      voice: clipVoice(lang, clip),
    })),
    ...[...pack.phrases, ...pack.selling.filter((p) => p.kind !== 'offer')].map((p) => ({
      clip: phraseClip(lang, p.id),
      text: p.text,
      lang,
      voice: sellerVoice(lang, 'phrases'),
    })),
    ...Object.entries(homePack(lang).aunty).map(([line, text]) => ({
      clip: auntyClip(lang, line),
      text,
      lang,
      voice: auntyVoice(lang),
      pro: auntyWhispers(lang) ? ('whisper' as const) : ('talk' as const),
    })),
  ]
})

const fingerprint = (job: Job) =>
  createHash('sha256')
    .update([job.text, job.voice, job.pro ?? ''].join('|'))
    .digest('hex')
    .slice(0, 12)

const manifest: Record<string, string> = existsSync(MANIFEST) ? JSON.parse(await readFile(MANIFEST, 'utf8')) : {}
/** Marks a clip that should have been recorded on Pro but was recorded on Flash. */
const ON_FLASH = '-flash'
const upToDate = (job: Job) => {
  const recorded = manifest[job.clip]
  const accepted = [fingerprint(job), ...(process.argv.includes('--pro') ? [] : [fingerprint(job) + ON_FLASH])]
  return accepted.includes(recorded) && existsSync(`public${job.clip}`)
}
const missing = jobs.filter((job) => !upToDate(job))
const characters = missing.reduce((sum, job) => sum + job.text.length, 0)
console.log(`${missing.length} of ${jobs.length} clips to record, ${characters} characters`)
console.log(`About ₹${((characters / 1000) * FLASH_PRICE).toFixed(2)} on Bulbul v4 Flash`)

if (!process.argv.includes('--dry') && missing.length > 0) {
  const sarvam = createSarvam({ apiKey: process.env.SARVAM_API_KEY })
  const notOnPro = new Set<string>()
  // The library's own error class is not the one it throws here, so look at the status instead.
  const status = (error: unknown) => (error as { statusCode?: number }).statusCode ?? 0
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

  let nextAt = 0
  const turn = () => {
    const at = Math.max(Date.now(), nextAt)
    nextAt = at + GAP_MS
    return wait(at - Date.now())
  }

  const say = async (job: Job, model: TtsModel, tries = 1): Promise<Buffer> => {
    await turn()
    const text = model === 'bulbul:v4-pro' && job.pro === 'whisper' ? `<whisper>${job.text}</whisper>` : job.text
    try {
      const audio = Buffer.from(await new Response(await sarvam.speak(text, job.lang, job.voice, model)).arrayBuffer())
      if (audio.length === 0) throw new Error('Bulbul returned an empty clip')
      return audio
    } catch (error) {
      if (status(error) !== 429 || tries === TRIES) throw error
      await wait(1000 * 2 ** tries)
      return say(job, model, tries + 1)
    }
  }

  const record = async (job: Job) => {
    if (!job.pro || notOnPro.has(job.voice)) return say(job, 'bulbul:v4-flash')
    try {
      return await say(job, 'bulbul:v4-pro')
    } catch (error) {
      if (!NOT_ENABLED.includes(status(error))) throw error
      if (!notOnPro.has(job.voice))
        console.log(`Bulbul v4 Pro does not have ${job.voice}. Using Flash, which can't whisper.`)
      notOnPro.add(job.voice)
      return say(job, 'bulbul:v4-flash')
    }
  }

  const queue = [...missing]
  const failed: string[] = []
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        try {
          const audio = await record(job)
          await mkdir(path.dirname(`public${job.clip}`), { recursive: true })
          await writeFile(`public${job.clip}`, audio)
          manifest[job.clip] = fingerprint(job) + (job.pro && notOnPro.has(job.voice) ? ON_FLASH : '')
        } catch (error) {
          failed.push(job.clip)
          console.error(
            `${job.clip} failed:`,
            status(error) || (error instanceof Error ? error.message.split('\n')[0] : 'unknown error'),
          )
        }
      }
    }),
  )
  await writeFile(MANIFEST, JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 2) + '\n')
  console.log(`Recorded ${missing.length - failed.length}. Failed ${failed.length}.`)
  if (failed.length > 0) process.exitCode = 1
}
