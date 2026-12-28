import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest'
import { gameStore, type Rpc } from '@/data/games'
import { testDb } from '@/data/testDb'
import { startHaggle } from '@/engine/haggle'
import { STALLS } from '@/engine/stalls'
import { openGame, resumeGame } from '../game/game'
import { playTurn, type TurnInput } from './turn'

let database: Awaited<ReturnType<typeof testDb>>
let user: string
let gameId: string
const sent: unknown[][] = []

const spyRpc: Rpc = (name, args) => {
  sent.push([name, args])
  return database.rpc(name, args)
}
const store = gameStore(spyRpc)

const sarvam = { transcribe: vi.fn(), askJson: vi.fn(), speak: vi.fn() }
const clip = new Blob(['VOICEBYTES'.repeat(400)], { type: 'audio/webm' })
const spoken = (over: Partial<TurnInput> = {}): TurnInput => ({
  gameId,
  turnKey: crypto.randomUUID(),
  clip,
  clipMs: 1500,
  home: 'hi',
  helped: true,
  ...over,
})
const play = (input: TurnInput, as = user) => playTurn({ store, sarvam }, as, input)
const saved = async () => (await store.read(user, gameId))!.state

beforeAll(async () => {
  database = await testDb()
}, 30_000)

beforeEach(async () => {
  user = await database.addUser()
  gameId = (await openGame(store, user, { stall: 'morning', home: 'hi', learn: 'kn' })).gameId
  sent.length = 0
  sarvam.transcribe.mockReset().mockResolvedValue('ಊಟ ಆಯ್ತಾ')
  sarvam.askJson.mockReset().mockResolvedValue({ kind: 'unclear' })
  sarvam.speak.mockReset().mockImplementation(async () => new Blob(['mp3']).stream())
})

afterEach(() => void vi.useRealTimers())

describe('a spoken turn', () => {
  test('is heard, judged and saved', async () => {
    const { status, body } = await play(spoken())
    expect(status).toBe(200)
    expect(body).toMatchObject({ heard: 'ಊಟ ಆಯ್ತಾ', line: 'secret', phraseId: 'ate', wrongLanguage: false })
    expect(await saved()).toMatchObject({ price: 70, turns: 1, secretFound: true })
  })
  test('tells Saaras which phrases to expect', async () => {
    await play(spoken())
    const [, lang, keyterms] = sarvam.transcribe.mock.calls[0]
    expect(lang).toBe('kn')
    expect(keyterms).toContain('ಊಟ ಆಯ್ತಾ?')
    expect(keyterms.length).toBeLessThanOrEqual(50)
  })
  test('sent twice counts once and gives the same result', async () => {
    const input = spoken()
    const first = await play(input)
    const second = await play(input)
    expect(second).toEqual(first)
    expect((await saved()).turns).toBe(1)
    expect(sarvam.transcribe).toHaveBeenCalledTimes(1)
  })
  test('sent while another is being heard is turned away', async () => {
    const hearing = Promise.withResolvers<string>()
    sarvam.transcribe.mockReturnValueOnce(hearing.promise)
    const first = play(spoken())
    await vi.waitFor(() => expect(sarvam.transcribe).toHaveBeenCalled())
    expect(await play(spoken())).toEqual({ status: 409, body: { error: 'busy' } })
    hearing.resolve('ಊಟ ಆಯ್ತಾ')
    expect((await first).status).toBe(200)
    expect((await saved()).turns).toBe(1)
  })
  test('in the wrong language gets a nudge and costs nothing', async () => {
    sarvam.transcribe.mockResolvedValue('थोड़ा कम कीजिए')
    sarvam.askJson.mockResolvedValue({ kind: 'counter', wrong_language: true })
    expect((await play(spoken())).body).toMatchObject({ line: 'nudge', wrongLanguage: true })
    expect(await saved()).toMatchObject({ price: 80, turns: 0 })
  })
})

test('words the game does not know come back with their meaning', async () => {
  sarvam.transcribe.mockResolvedValue('ಆ ಅಂಗಡಿಯಲ್ಲಿ ಕಡಿಮೆ ಇದೆ')
  sarvam.askJson.mockResolvedValue({ kind: 'counter', meaning: 'उस दुकान में कम है' })
  expect((await play(spoken())).body).toMatchObject({ heard: 'ಆ ಅಂಗಡಿಯಲ್ಲಿ ಕಡಿಮೆ ಇದೆ', meaning: 'उस दुकान में कम है' })
})

describe('small talk', () => {
  beforeEach(() => {
    sarvam.transcribe.mockResolvedValue('ಮಳೆ ಬರುತ್ತಾ')
    sarvam.askJson.mockResolvedValue({ kind: 'offtopic', reply: 'ಹೌದು, ಬರುತ್ತೆ!', reply_meaning: 'हाँ, होगी!' })
  })
  test("is answered in the seller's voice", async () => {
    const { body } = await play(spoken())
    expect(body).toMatchObject({
      line: 'small_talk',
      reply: { text: 'ಹೌದು, ಬರುತ್ತೆ!', meaning: 'हाँ, होगी!', audio: btoa('mp3') },
    })
    expect(sarvam.speak).toHaveBeenCalledWith('ಹೌದು, ಬರುತ್ತೆ!', 'kn', 'chetan_kn_conversation')
  })
  test('falls back to the recorded line if the voice fails', async () => {
    sarvam.speak.mockRejectedValue(new Error('down'))
    const { status, body } = await play(spoken())
    expect(status).toBe(200)
    expect(body).toMatchObject({ line: 'small_talk' })
    expect(body).not.toHaveProperty('reply')
  })
})

describe('turns that must not count', () => {
  test.each([{ clipMs: 399 }, { clip: new Blob(['x'.repeat(2047)]) }])(
    'a clip that is too short is silent and Sarvam is not called',
    async (over) => {
      expect(await play(spoken(over))).toEqual({ status: 422, body: { error: 'silent' } })
      expect(sarvam.transcribe).not.toHaveBeenCalled()
    },
  )
  test('a clip with no words is silent, and the player can go again at once', async () => {
    sarvam.transcribe.mockResolvedValueOnce('  ')
    expect((await play(spoken())).body).toEqual({ error: 'silent' })
    expect((await play(spoken())).status).toBe(200)
  })
  test('Sarvam failing is slow, changes nothing, and the player can go again at once', async () => {
    sarvam.transcribe.mockRejectedValueOnce(new Error('timeout'))
    expect(await play(spoken())).toEqual({ status: 503, body: { error: 'slow' } })
    expect((await saved()).turns).toBe(0)
    expect((await play(spoken())).status).toBe(200)
  })
  test('Sarvam taking more than 8 seconds is slow, and its late answer is ignored', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const hearing = Promise.withResolvers<string>()
    sarvam.transcribe.mockReturnValueOnce(hearing.promise)
    const turn = play(spoken())
    while (sarvam.transcribe.mock.calls.length === 0) await new Promise((resolve) => setImmediate(resolve))
    await vi.advanceTimersByTimeAsync(8001)
    expect((await turn).body).toEqual({ error: 'slow' })
    hearing.resolve('ಊಟ ಆಯ್ತಾ')
    await new Promise((resolve) => setImmediate(resolve))
    expect((await saved()).turns).toBe(0)
  })
  test("another player's game is not found", async () => {
    const stranger = await database.addUser()
    expect(await play(spoken(), stranger)).toEqual({ status: 404, body: { error: 'missing' } })
    expect(sarvam.transcribe).not.toHaveBeenCalled()
  })
})

describe('limits', () => {
  const useUp = (as: string, turns: number) =>
    database.db.query('insert into usage values (india_today(), $1, $2)', [as, turns])

  test('the 60th turn of the day works and the 61st does not', async () => {
    await useUp(user, 59)
    expect((await play(spoken())).status).toBe(200)
    sarvam.transcribe.mockClear()
    expect(await play(spoken())).toEqual({ status: 429, body: { error: 'limit' } })
    expect(sarvam.transcribe).not.toHaveBeenCalled()
  })
  test('tapping a phrase still works after the limit', async () => {
    await useUp(user, 60)
    expect((await play(spoken({ clip: undefined, phraseId: 'ate' }))).status).toBe(200)
  })
  test('everyone together gets 1,500 turns and no more', async () => {
    await database.db.query('delete from usage')
    await useUp(crypto.randomUUID(), 1499)
    expect((await play(spoken())).status).toBe(200)
    expect((await play(spoken())).body).toEqual({ error: 'limit' })
    await database.db.query('delete from usage')
  })
})

describe('without a microphone', () => {
  test('a tapped phrase counts as a move, with help', async () => {
    const { body } = await play(spoken({ clip: undefined, phraseId: 'ate', helped: false }))
    expect(body).toMatchObject({ line: 'secret', phraseId: 'ate' })
    expect(sarvam.transcribe).not.toHaveBeenCalled()
    const { rows } = await database.db.query('select helped from phrase_days where user_id = $1', [user])
    expect(rows).toEqual([{ helped: true }])
  })
  test('an unknown phrase is refused', async () =>
    expect((await play(spoken({ clip: undefined, phraseId: 'nope' }))).status).toBe(400))
})

describe('what is saved', () => {
  test("no part of the player's recording reaches the database", async () => {
    await play(spoken())
    expect(sent.length).toBeGreaterThan(1)
    for (const call of sent) {
      expect(JSON.stringify(call)).not.toContain('VOICE')
      expect(Object.values(call[1] as object).some((v) => v instanceof Blob || ArrayBuffer.isView(v))).toBe(false)
    }
  })
  test('a phrase said once without help that day counts as unhelped', async () => {
    await play(spoken({ helped: true }))
    await play(spoken({ helped: false }))
    await play(spoken({ helped: true }))
    const { rows } = await database.db.query('select phrase_id, helped from phrase_days where user_id = $1', [user])
    expect(rows).toEqual([{ phrase_id: 'ate', helped: false }])
  })
})

describe('opening a stall', () => {
  test('overpaying at the first stall raises the price at the second', async () => {
    sarvam.transcribe.mockResolvedValue('ಸರಿ, ಕೊಡಿ')
    await play(spoken())
    expect((await saved()).paid).toBe(80)
    const noon = await openGame(store, user, { stall: 'noon', home: 'hi', learn: 'kn' })
    expect(noon).toMatchObject({ state: { ask: 90, price: 90 }, line: 'gossip' })
  })
  test('coming back repeats the last thing that was said', async () => {
    expect(await resumeGame(store, user, gameId)).toMatchObject({ line: 'open', learn: 'kn' })
    await play(spoken())
    expect(await resumeGame(store, user, gameId)).toMatchObject({ line: 'secret', state: { price: 70 } })
    const noon = await store.create(user, {
      stall: 'noon',
      home: 'hi',
      learn: 'kn',
      state: startHaggle(STALLS.noon, 90),
    })
    expect(await resumeGame(store, user, noon.id)).toMatchObject({ line: 'gossip' })
    expect(await resumeGame(store, await database.addUser(), gameId)).toBeNull()
  })
  test('a new player hears the normal price', async () =>
    expect(await openGame(store, user, { stall: 'noon', home: 'hi', learn: 'kn' })).toMatchObject({
      state: { price: 80 },
      line: 'open',
    }))
})

describe('the last kilo', () => {
  test('is played by its own rules', async () => {
    const game = await openGame(store, user, { stall: 'evening', home: 'hi', learn: 'kn' })
    expect(game).toMatchObject({ state: { stall: 'evening', rivalBid: 45 }, line: 'open' })
    gameId = game.gameId
    expect((await play(spoken())).body).toMatchObject({ line: 'warmed', state: { favour: 1, rivalBid: 50 } })
    sarvam.transcribe.mockResolvedValue('कम कीजिए')
    sarvam.askJson.mockResolvedValue({ wrong_language: true })
    expect((await play(spoken())).body).toMatchObject({ line: 'nudge', state: { turns: 1 } })
  })
})

describe('minding the stall', () => {
  test('is played by its own rules, with its own phrases', async () => {
    const game = await openGame(store, user, { stall: 'afternoon', home: 'hi', learn: 'kn' })
    expect(game).toMatchObject({ state: { stall: 'afternoon', price: 30 }, line: 'open' })
    gameId = game.gameId
    sarvam.transcribe.mockResolvedValue('ಇವತ್ತು ಏನು ಅಡುಗೆ')
    expect((await play(spoken())).body).toMatchObject({ line: 'secret', phraseId: 'cooking', state: { limit: 55 } })
    expect(sarvam.transcribe.mock.calls[0][2]).toContain('ಇವತ್ತು ಏನು ಅಡುಗೆ?')
    const tapped = (phraseId: string) => play(spoken({ clip: undefined, phraseId }))
    expect((await tapped('very_fresh')).body).toMatchObject({ line: 'raise', state: { price: 40 } })
    expect((await tapped('less')).status).toBe(400)
    sarvam.transcribe.mockResolvedValue('ಮಳೆ ಬರುತ್ತಾ')
    sarvam.askJson.mockResolvedValue({ kind: 'offtopic', reply: 'ಹೌದು!' })
    expect((await play(spoken())).body).not.toHaveProperty('reply')
  })
})

describe('access from the browser', () => {
  test('players see only their own games', async () => {
    const stranger = await database.addUser()
    expect(await database.asPlayer(user, 'select id from games')).toEqual([{ id: gameId }])
    expect(await database.asPlayer(stranger, 'select id from games')).toEqual([])
  })
  test.each([
    `update games set paid = 1`,
    `insert into stickers (user_id, sticker, lang) values (auth.uid(), 'solo', 'kn')`,
    `select * from usage`,
    `select * from challenges`,
    `select new_game(auth.uid(), 'noon', 'hi', 'kn', '{"ask": 1}')`,
    `select read_game(auth.uid(), gen_random_uuid())`,
  ])('is refused: %s', async (sql) => {
    await expect(database.asPlayer(user, sql)).rejects.toThrow(/permission denied/)
  })
})
