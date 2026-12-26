/**
 * Records every line that is the same in every game, so playing them is instant and free.
 * Needs SARVAM_API_KEY in .env.local. Only records what is new or changed.
 * Records every language, or only some: --lang=kn,hi
 * Add --dry to see the count and cost without recording.
 * Add --pro once Bulbul v4 Pro is enabled, to record aunty again with her whisper.
 */
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { SarvamAIError } from 'sarvamai'
import { homePack, learnPack } from '../src/content'
import { isLang, LANGS, type Lang } from '../src/voice/lang'
import { auntyClip, phraseClip, sellerRecordings } from '../src/voice/recordings'
import { createSarvam, type TtsModel } from '../src/voice/sarvam'
import { auntyVoice, clipVoice, sellerVoice } from '../src/voice/voices'

type Job = { clip: string; text: string; lang: Lang; voice: string; whisper?: boolean }

const AT_ONCE = 4
/** How Sarvam may refuse a model that is not enabled for a key. */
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
      whisper: true,
    })),
  ]
})

const fingerprint = (job: Job) =>
  createHash('sha256')
    .update([job.text, job.voice, job.whisper ? 'whisper' : ''].join('|'))
    .digest('hex')
    .slice(0, 12)

const manifest: Record<string, string> = existsSync(MANIFEST) ? JSON.parse(await readFile(MANIFEST, 'utf8')) : {}
/** Marks a clip that should have been whispered but was recorded on Flash. */
const NO_WHISPER = '-flash'
const upToDate = (job: Job) => {
  const recorded = manifest[job.clip]
  const accepted = [fingerprint(job), ...(process.argv.includes('--pro') ? [] : [fingerprint(job) + NO_WHISPER])]
  return accepted.includes(recorded) && existsSync(`public${job.clip}`)
}
const missing = jobs.filter((job) => !upToDate(job))
const characters = missing.reduce((sum, job) => sum + job.text.length, 0)
console.log(`${missing.length} of ${jobs.length} clips to record, ${characters} characters`)
console.log(`About ₹${((characters / 1000) * FLASH_PRICE).toFixed(2)} on Bulbul v4 Flash`)

if (!process.argv.includes('--dry') && missing.length > 0) {
  const sarvam = createSarvam({ apiKey: process.env.SARVAM_API_KEY })
  let proAvailable = true

  const say = async (job: Job, model: TtsModel) => {
    const text = model === 'bulbul:v4-pro' ? `<whisper>${job.text}</whisper>` : job.text
    const audio = Buffer.from(await new Response(await sarvam.speak(text, job.lang, job.voice, model)).arrayBuffer())
    if (audio.length === 0) throw new Error('Bulbul returned an empty clip')
    return audio
  }

  const record = async (job: Job) => {
    if (!job.whisper || !proAvailable) return say(job, 'bulbul:v4-flash')
    try {
      return await say(job, 'bulbul:v4-pro')
    } catch (error) {
      if (!(error instanceof SarvamAIError) || !NOT_ENABLED.includes(error.statusCode ?? 0)) throw error
      if (proAvailable)
        console.log('Bulbul v4 Pro is not enabled for this key. Using Flash for aunty, without the whisper.')
      proAvailable = false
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
          manifest[job.clip] = fingerprint(job) + (job.whisper && !proAvailable ? NO_WHISPER : '')
        } catch (error) {
          failed.push(job.clip)
          console.error(`${job.clip} failed:`, error instanceof Error ? error.message.split('\n')[0] : 'unknown error')
        }
      }
    }),
  )
  await writeFile(MANIFEST, JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 2) + '\n')
  console.log(`Recorded ${missing.length - failed.length}. Failed ${failed.length}.`)
  if (failed.length > 0) process.exitCode = 1
}
