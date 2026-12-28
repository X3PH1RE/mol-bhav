import type { GameState, PlaceId, SpokenLine, StallId } from '@/engine/types'
import type { Lang } from '@/voice/lang'
import type { Challenge } from './challenge'
import type { Khata } from './khata'
import type { Pair } from './languages'
import type { Day } from './progress'

/** Calls one of the database functions in supabase/migrations. */
export type Rpc = <T>(name: string, args: Record<string, unknown>) => Promise<T>

export type TurnResult = {
  heard: string
  /** Only for words that are not one of our phrases, in the language the player knows. */
  meaning?: string
  state: GameState
  line: SpokenLine
  phraseId?: string
  wrongLanguage: boolean
}

type Claim =
  | { status: 'missing' }
  | { status: 'busy' }
  | { status: 'limit' }
  | { status: 'done'; result: TurnResult }
  | { status: 'go'; state: GameState; learn: Lang }

/** Spoken turns a day. They protect the Sarvam credits, so tapped phrases are not counted. */
const PLAYER_LIMIT = 60
const TOTAL_LIMIT = 1500

export const gameStore = (rpc: Rpc) => ({
  create: (user: string, game: { stall: PlaceId; home: Lang; learn: Lang; state: GameState }) =>
    rpc<{ id: string }>('new_game', {
      p_user: user,
      p_stall: game.stall,
      p_home: game.home,
      p_learn: game.learn,
      p_state: game.state,
    }),

  read: (user: string, gameId: string) =>
    rpc<{ state: GameState; home: Lang; learn: Lang; line: SpokenLine | null } | null>('read_game', {
      p_user: user,
      p_game: gameId,
    }),

  paidToday: (user: string, stall: StallId) => rpc<number | null>('paid_today', { p_user: user, p_stall: stall }),

  readDay: (user: string, learn: Lang) => rpc<Day>('read_day', { p_user: user, p_learn: learn }),

  readKhata: (user: string, learn: Lang) => rpc<Khata>('read_khata', { p_user: user, p_learn: learn }),

  /** Null if they have never played. */
  readPair: (user: string) => rpc<Pair | null>('read_pair', { p_user: user }),

  createChallenge: (user: string, learn: Lang, stall: StallId, code: string) =>
    rpc<Challenge | null>('create_challenge', { p_user: user, p_learn: learn, p_stall: stall, p_code: code }),

  readChallenge: (code: string) => rpc<Challenge | null>('read_challenge', { p_code: code }),

  startTurn: (user: string, gameId: string, turnKey: string, spoken: boolean) =>
    rpc<Claim>('start_turn', {
      p_user: user,
      p_game: gameId,
      p_key: turnKey,
      p_spoken: spoken,
      p_player_limit: PLAYER_LIMIT,
      p_total_limit: TOTAL_LIMIT,
    }),

  finishTurn: (gameId: string, turnKey: string, result: TurnResult, helped: boolean) =>
    rpc<boolean>('finish_turn', {
      p_game: gameId,
      p_key: turnKey,
      p_state: result.state,
      p_result: result,
      p_phrase: result.phraseId ?? null,
      p_helped: helped,
    }),

  cancelTurn: (gameId: string, turnKey: string) => rpc<true | null>('cancel_turn', { p_game: gameId, p_key: turnKey }),
})

export type GameStore = ReturnType<typeof gameStore>
