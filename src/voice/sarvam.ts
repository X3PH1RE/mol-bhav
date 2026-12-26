import { SarvamAI, SarvamAIClient } from 'sarvamai'
import type { Lang } from './lang'

export type TtsModel = 'bulbul:v4-flash' | 'bulbul:v4-pro'
export type JudgeModel = 'sarvam-105b' | 'sarvam-105b-conversations'

const LIVE_SECONDS = 8
const PRO_SECONDS = 90

type Options = { apiKey: string | undefined; fetch?: typeof globalThis.fetch }

/** The only code that talks to Sarvam. Server side only: it holds the key. */
export function createSarvam({ apiKey, fetch }: Options) {
  if (!apiKey) throw new Error('SARVAM_API_KEY is missing. Add it to .env.local.')

  // No retries: a player waiting on a reply should hear "say that again" instead of a second wait.
  const client = new SarvamAIClient({
    apiSubscriptionKey: apiKey,
    fetch,
    maxRetries: 0,
    timeoutInSeconds: LIVE_SECONDS,
  })
  const code = (lang: Lang) => `${lang}-IN` as const

  return {
    async transcribe(clip: Blob, lang: Lang, keyterms: string[]): Promise<string> {
      const result = await client.speechToText.transcribe({
        file: clip,
        model: 'saaras:v4',
        mode: 'transcribe',
        language_code: code(lang),
        // One comma in any of them and Sarvam refuses the whole request.
        ...(keyterms.length > 0 && { keyterms: keyterms.map((term) => term.replace(/[,;]\s*/g, ' ')) }),
      })
      return result.transcript
    },

    async speak(text: string, lang: Lang, voice: string, model: TtsModel = 'bulbul:v4-flash') {
      const result = await client.textToSpeech.convertStream(
        {
          text,
          language_code: code(lang),
          // The stable SDK does not list v4 Pro or every voice yet, but the API accepts them.
          model: model as SarvamAI.TextToSpeechModel,
          speaker: voice as SarvamAI.TextToSpeechSpeaker,
          output_audio_codec: 'mp3',
        },
        { timeoutInSeconds: model === 'bulbul:v4-pro' ? PRO_SECONDS : LIVE_SECONDS },
      )
      const stream = result.stream()
      if (!stream) throw new Error('Bulbul returned no audio')
      return stream
    },

    async askJson<T>(system: string, user: string, schema: Record<string, unknown>, model: JudgeModel): Promise<T> {
      const result = await client.chat.completionsV2({
        model,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        temperature: 0,
        max_tokens: 200,
        stream: false,
        // Thinking is on by default and would use up max_tokens before any answer is written.
        // The conversations model never thinks, and has no such setting.
        ...(model === 'sarvam-105b' && { reasoning_effort: null as unknown as undefined }),
        response_format: { type: 'json_schema', json_schema: { name: 'answer', strict: true, schema } },
      })
      return JSON.parse(result.choices[0].message.content ?? '') as T
    },
  }
}

export type Sarvam = ReturnType<typeof createSarvam>

let shared: Sarvam | undefined
export const sarvam = () => (shared ??= createSarvam({ apiKey: process.env.SARVAM_API_KEY }))

/** Only needs the key once it is used, so tapped phrases work without one. */
export const sarvamWhenNeeded = (): Sarvam => ({
  transcribe: async (...args) => sarvam().transcribe(...args),
  speak: async (...args) => sarvam().speak(...args),
  askJson: async (...args) => sarvam().askJson(...args),
})
