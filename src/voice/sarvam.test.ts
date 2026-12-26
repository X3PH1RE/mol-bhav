import { expect, test, vi } from 'vitest'
import { createSarvam, sarvamWhenNeeded } from './sarvam'

type Call = { url: string; init: RequestInit }

function fakeNetwork(reply: () => Response | Promise<Response>) {
  const calls: Call[] = []
  const fetch = vi.fn(async (url: string | URL | Request, init: RequestInit = {}) => {
    calls.push({ url: String(url), init })
    return reply()
  }) as unknown as typeof globalThis.fetch
  return { calls, sarvam: createSarvam({ apiKey: 'test-key', fetch }) }
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

const formOf = (call: Call) =>
  new Response(call.init.body as BodyInit, { headers: call.init.headers as HeadersInit }).formData()

test('transcribe sends the clip to Saaras v4 with the language and key terms', async () => {
  const { calls, sarvam } = fakeNetwork(() => json({ request_id: 'r', transcript: 'ಊಟ ಆಯ್ತಾ', language_code: 'kn-IN' }))
  const heard = await sarvam.transcribe(new Blob(['sound'], { type: 'audio/webm' }), 'kn', ['ಊಟ ಆಯ್ತಾ?'])

  expect(heard).toBe('ಊಟ ಆಯ್ತಾ')
  expect(calls[0].url).toBe('https://api.sarvam.ai/speech-to-text')
  const form = await formOf(calls[0])
  expect(form.get('model')).toBe('saaras:v4')
  expect(form.get('language_code')).toBe('kn-IN')
  expect(form.getAll('keyterms').join()).toContain('ಊಟ ಆಯ್ತಾ?')
})

test('speak always names the model and the voice', async () => {
  const { calls, sarvam } = fakeNetwork(() => new Response('mp3-bytes', { headers: { 'content-type': 'audio/mpeg' } }))
  const audio = await sarvam.speak('ಸರಿ', 'kn', 'chetan_kn_conversation')

  expect(await new Response(audio).text()).toBe('mp3-bytes')
  expect(calls[0].url).toBe('https://api.sarvam.ai/text-to-speech/stream')
  expect(JSON.parse(String(calls[0].init.body))).toMatchObject({
    text: 'ಸರಿ',
    language_code: 'kn-IN',
    model: 'bulbul:v4-flash',
    speaker: 'chetan_kn_conversation',
    output_audio_codec: 'mp3',
  })
})

test('Odia uses the code the speech APIs expect', async () => {
  const { calls, sarvam } = fakeNetwork(() => new Response('x'))
  await sarvam.speak('ନମସ୍କାର', 'od', 'any_voice')
  expect(JSON.parse(String(calls[0].init.body)).language_code).toBe('od-IN')
})

test('askJson returns the parsed answer and asks for a strict schema', async () => {
  const { calls, sarvam } = fakeNetwork(() =>
    json({
      id: '1',
      object: 'chat.completion',
      created: 1,
      model: 'sarvam-105b',
      choices: [{ index: 0, finish_reason: 'stop', message: { role: 'assistant', content: '{"kind":"warmth"}' } }],
    }),
  )
  const schema = {
    type: 'object',
    properties: { kind: { type: 'string' } },
    required: ['kind'],
    additionalProperties: false,
  }
  const answer = await sarvam.askJson<{ kind: string }>('rules', 'words', schema, 'sarvam-105b')

  expect(answer).toEqual({ kind: 'warmth' })
  const sent = JSON.parse(String(calls[0].init.body))
  expect(sent.model).toBe('sarvam-105b')
  // Thinking is on by default and would use up the short reply before any answer is written.
  expect(sent.reasoning_effort).toBeNull()
  expect(sent.response_format).toMatchObject({ type: 'json_schema', json_schema: { strict: true, schema } })
})

test('the conversations model is not sent a thinking setting, as it never thinks', async () => {
  const { calls, sarvam } = fakeNetwork(() =>
    json({
      id: '1',
      object: 'chat.completion',
      created: 1,
      model: 'm',
      choices: [{ index: 0, finish_reason: 'stop', message: { role: 'assistant', content: '{}' } }],
    }),
  )
  await sarvam.askJson('rules', 'words', {}, 'sarvam-105b-conversations')
  expect(JSON.parse(String(calls[0].init.body))).not.toHaveProperty('reasoning_effort')
})

test('without a key, only using Sarvam fails, so tapped phrases still work', async () => {
  vi.stubEnv('SARVAM_API_KEY', '')
  const lazy = sarvamWhenNeeded()
  await expect(lazy.transcribe(new Blob(['sound']), 'kn', [])).rejects.toThrow('SARVAM_API_KEY is missing')
  vi.unstubAllEnvs()
})

test('a failing call is not retried, so a player never waits twice', async () => {
  const { calls, sarvam } = fakeNetwork(() => json({ error: { message: 'busy' } }, 503))
  await expect(sarvam.transcribe(new Blob(['sound']), 'kn', [])).rejects.toThrow()
  expect(calls).toHaveLength(1)
})

test('a missing key is explained', () => {
  expect(() => createSarvam({ apiKey: '' })).toThrow('SARVAM_API_KEY is missing. Add it to .env.local.')
})

test('commas are taken out of keyterms, as Sarvam refuses the whole request over one', async () => {
  const { calls, sarvam } = fakeNetwork(() => json({ request_id: '1', transcript: 'x', language_code: 'kn-IN' }))
  await sarvam.transcribe(new Blob(['sound']), 'kn', ['ಸರಿ, ಕೊಡಿ', 'yes;no'])
  const sent = await new Response(calls[0].init.body as BodyInit, { headers: calls[0].init.headers }).text()
  expect(sent).toContain('ಸರಿ ಕೊಡಿ')
  expect(sent).toContain('yes no')
})
