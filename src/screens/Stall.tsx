'use client'

import Link from 'next/link'
import { Aunty } from '@/art/Aunty'
import { Lakshmi } from '@/art/Lakshmi'
import { Customer, Rival } from '@/art/Rival'
import { Scale } from '@/art/Scale'
import { Seller } from '@/art/Seller'
import { Tomato } from '@/art/Tomato'
import type { Challenge } from '@/data/challenge'
import type { Pair } from '@/data/languages'
import { isFavourite, turnsLeft } from '@/engine/rival'
import { COST, customerTurnsLeft, profit } from '@/engine/sell'
import type { PlaceId, RivalState, SellState } from '@/engine/types'
import { htmlLang } from '@/voice/lang'
import { EmptyBattery, Mic, Speaker } from './icons'
import styles from './Stall.module.css'
import { useStall } from './useStall'

type Scene = {
  title: string
  seller: typeof Seller
  goods: 'tomatoes' | 'bananas'
  /** The price at which the scale is level. */
  fair: number
  /** The price that weighs it down, if not the asking price. */
  heavy?: number
  thinking: string
  secret: string
  lost: string
  next: { href: string; label: string }
}

const SCENES: Record<PlaceId, Scene> = {
  morning: {
    title: 'Tomatoes from Manju anna',
    seller: Seller,
    goods: 'tomatoes',
    fair: 55,
    thinking: 'Manju anna is thinking',
    secret: 'Secret found: he wants to beat the rain',
    lost: 'He packed up before the rain. Ask about his day first, then about the price.',
    next: { href: '/battery', label: 'Next stall' },
  },
  noon: {
    title: 'Bananas from Lakshmi akka',
    seller: Lakshmi,
    goods: 'bananas',
    fair: 45,
    thinking: 'Lakshmi akka is thinking',
    secret: "Secret found: they won't last until tomorrow",
    lost: 'She sold them to someone else. Ask about the bananas first, then about the price.',
    next: { href: '/results', label: 'See how you did' },
  },
  afternoon: {
    title: 'Mind the stall',
    seller: Customer,
    goods: 'tomatoes',
    fair: COST,
    heavy: 50,
    thinking: 'She is thinking',
    secret: 'Secret found: she has guests tonight',
    lost: "She went to another stall. Say no twice at most, then say something nice. Ask what she's cooking.",
    next: { href: '/stall/evening', label: 'On to closing time' },
  },
  evening: {
    title: 'The last kilo of tomatoes',
    seller: Seller,
    goods: 'tomatoes',
    fair: 55,
    thinking: 'Manju anna is deciding',
    secret: 'Secret found: he looks after his regulars',
    lost: 'She took it home. Be friendly before you talk money: he looks after people who come back.',
    next: { href: '/results', label: 'See how you did' },
  },
}

const count = (turns: number) => `${turns} ${turns === 1 ? 'turn' : 'turns'}`

const Waves = () => (
  <span aria-hidden="true" className={styles.waves}>
    {[0, 0.12, 0.3, 0.05, 0.22, 0.16, 0.34].map((delay) => (
      <span key={delay} style={{ animationDelay: `${delay}s` }} />
    ))}
  </span>
)

function Battery({ percent }: { percent: number }) {
  return (
    <span className={styles.battery}>
      <svg aria-hidden="true" width="30" height="16" viewBox="0 0 30 16">
        <rect x="1.5" y="1.5" width="23" height="13" rx="3" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <rect x="26" y="5" width="3" height="6" rx="1" fill="currentColor" />
        <rect x="4" y="4" width={Math.max(1, percent / 5)} height="8" fill="#d9311f" />
      </svg>
      <span>
        {percent}%<span className={styles.hidden}> battery left on her phone</span>
      </span>
    </span>
  )
}

function against(friend: number, paid: number) {
  if (paid < friend) return `You beat your friend, who paid ₹${friend}.`
  if (paid === friend) return `Your friend paid ₹${friend} too. Call it a draw.`
  return `Your friend paid ₹${friend}, so they win this one.`
}

/** How the last kilo was won. */
const outbid = ({ paid, rivalBid }: RivalState) =>
  paid === rivalBid
    ? `She offered ₹${rivalBid} too, but he would rather sell to you.`
    : `She stopped at ₹${rivalBid}. A kind word to Manju anna would have cost less.`

/** How well the player sold. */
function sale({ paid, secretFound }: SellState) {
  const made = profit(paid!)
  if (made < 0) return `That's ₹${-made} less than they cost. Don't take her first offer.`
  if (made === 0) return 'That is just what they cost, so you made nothing. Hold out a little longer.'
  if (!secretFound) return `That's ₹${made} more than they cost. Ask what she's cooking, and she may pay more.`
  return `That's ₹${made} more than they cost. Watch out, she'll be back at closing time.`
}

type Props = { stall: PlaceId; pair: Pair; resumeId?: string; challenge?: Challenge }

export function Stall({ stall, pair, resumeId, challenge }: Props) {
  const s = useStall(stall, pair, resumeId, challenge?.code)
  const scene = SCENES[stall]
  const { state, phrase } = s
  const over = state?.status === 'deal' || state?.status === 'left'
  const solo = stall !== 'morning'
  const rival = state?.stall === 'evening' ? state : undefined
  const selling = state?.stall === 'afternoon' ? state : undefined
  const secretFound = state && (state.stall === 'evening' ? isFavourite(state) : state.secretFound)
  const busy = s.phase !== 'idle' && s.phase !== 'listening'

  if (s.phase === 'closed') {
    return (
      <main className={styles.closed}>
        <h1>The stall didn&apos;t open</h1>
        <p>Check your connection and try again. Your progress is safe.</p>
        <button type="button" className="button red" onClick={s.retry}>
          Try again
        </button>
        <Link href="/market">Back to the market</Link>
      </main>
    )
  }

  return (
    <main className={styles.screen} data-stall={stall}>
      <h1 className={styles.hidden}>{scene.title}</h1>
      <div className={styles.stage}>
        <div className={styles.scene}>
          <div className={styles.glow} />
          <div className={styles.town} />
          <svg
            aria-hidden="true"
            viewBox="0 0 220 170"
            className={styles.cloud}
            data-here={stall === 'morning' && secretFound}
          >
            <g className={styles.rain} stroke="#2467e8" strokeWidth="5" strokeLinecap="round">
              <path d="M40 90v16M80 100v16M120 88v16M160 100v16M60 130v16M100 136v16M140 128v16" />
            </g>
            <path d="M34 84A26 26 0 0 1 36 34A40 40 0 0 1 112 22A34 34 0 0 1 172 40A24 24 0 0 1 184 84Z" fill="#fff" />
            <path d="M34 84A26 26 0 0 1 14 62Q100 76 206 62A24 24 0 0 1 184 84Z" fill="#dce6fb" />
          </svg>
          <scene.seller className={styles.seller} mood={state?.mood} talking={s.talker === 'seller'} />
          <div className={styles.counter} />
          {state && (
            <Scale
              className={styles.scale}
              price={state.price}
              ask={scene.heavy ?? state.ask}
              fair={scene.fair}
              goods={scene.goods}
              spotted={secretFound}
            />
          )}
          {rival && (
            <Rival className={styles.rival} bid={rival.rivalBid} status={rival.status} talking={s.talker === 'rival'} />
          )}
          <div className={styles.awning} />
          <div className={styles.charm} />
          {s.speech && (
            <div className={styles.bubble} data-from={s.speech.from} aria-live="polite">
              <p lang={htmlLang(pair.learn)}>{s.speech.learn}</p>
              {s.speech.home && <p lang={htmlLang(pair.home)}>{s.speech.home}</p>}
            </div>
          )}
          {secretFound && !over && (
            <p className={`pop ${styles.clue}`}>
              <span>{scene.secret}</span>
            </p>
          )}
          {selling && !secretFound && !over && (
            <p className={styles.clue}>
              <span>These cost you ₹{COST} a kilo</span>
            </p>
          )}
        </div>
        <Link href="/market" aria-label="Leave the stall" className={`button ${styles.leave}`}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20">
            <path d="M3 3L17 17M17 3L3 17" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </Link>
      </div>

      <section className={styles.panel}>
        {s.you && (
          <div className={`pop ${styles.you}`} role="status">
            <span className={styles.hidden}>You said: </span>
            <p lang={htmlLang(pair.learn)}>{s.you.words}</p>
            {s.you.meaning && <p lang={htmlLang(pair.home)}>{s.you.meaning}</p>}
          </div>
        )}
        {rival ? (
          <div className={styles.alone}>
            <Tomato className={styles.dead} />
            <h2>Someone else wants it</h2>
            <p>{over ? 'There was only one kilo.' : `Outbid her, or win him over. ${count(turnsLeft(rival))} left.`}</p>
          </div>
        ) : stall === 'afternoon' ? (
          <div className={styles.alone}>
            <Tomato className={styles.dead} />
            <h2>Manju anna went for tea</h2>
            <p>
              {over
                ? 'He will be back in a minute.'
                : `Get a good price. ${count(selling ? customerTurnsLeft(selling) : 6)} left.`}
            </p>
          </div>
        ) : solo ? (
          <div className={styles.alone}>
            <EmptyBattery className={styles.dead} />
            <h2>Aunty&apos;s phone is off</h2>
            <p>You&apos;re on your own now.</p>
          </div>
        ) : (
          <div className={styles.call}>
            <h2>Sunita aunty is on the call</h2>
            <Battery percent={Math.max(2, 9 - 3 * (state?.turns ?? 0))} />
            <Aunty className={styles.aunty} talking={s.talker === 'aunty'} />
            <p lang={htmlLang(pair.home)} className={styles.whisper}>
              {s.whisper}
            </p>
          </div>
        )}

        {over ? (
          <div className={`pop ${styles.end}`}>
            <h2>
              {state.status === 'deal'
                ? `You ${selling ? 'sold at' : 'paid'} ₹${state.paid}`
                : rival
                  ? 'She got there first'
                  : selling
                    ? 'She walked away'
                    : 'No deal this time'}
            </h2>
            <p>
              {state.status !== 'deal'
                ? scene.lost
                : rival
                  ? outbid(rival)
                  : selling
                    ? sale(selling)
                    : challenge
                      ? against(challenge.paid, state.paid!)
                      : `The asking price was ₹${state.ask}.`}
            </p>
            <div className={styles.actions}>
              <button type="button" className="button plain" onClick={s.playAgain}>
                Again
              </button>
              {state.status === 'deal' ? (
                <Link href={scene.next.href} className="button red">
                  {scene.next.label}
                </Link>
              ) : (
                <Link href="/market" className="button red">
                  To the market
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className={styles.turn}>
            {phrase && (
              <div className={styles.phrase} data-said={s.said}>
                <div>
                  <p lang={htmlLang(pair.learn)}>{phrase.text}</p>
                  <p lang={htmlLang(pair.home)}>
                    <b>{phrase.sound}</b> ({phrase.meaning})
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Hear it"
                  className={`button ${styles.hear}`}
                  onClick={() => s.hearPhrase(phrase.id)}
                >
                  <Speaker />
                </button>
              </div>
            )}
            {solo && !s.pocket && (
              <p className={styles.prompt}>{rival ? 'What will you say to him?' : 'What will you say to her?'}</p>
            )}
            {solo && s.pocket && (
              <ul className={styles.pocket}>
                {s.pocket.map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => s.sayForMe(p.id)} aria-disabled={busy}>
                      <b lang={htmlLang(pair.learn)}>{p.text}</b>
                      <span lang={htmlLang(pair.home)}>
                        {p.sound} ({p.meaning})
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p role="status" className={styles.notice}>
              {s.notice}
            </p>
            {s.canSpeak ? (
              <>
                <button type="button" className="button red" onClick={s.tapMic} aria-disabled={busy}>
                  {s.phase === 'listening' ? (
                    <>
                      <Waves />
                      Listening
                    </>
                  ) : s.phase === 'thinking' ? (
                    scene.thinking
                  ) : (
                    <>
                      <Mic />
                      Tap and say it
                    </>
                  )}
                </button>
                {solo && s.pocket && <p className={styles.quiet}>Say one out loud, or tap it and I&apos;ll say it.</p>}
                {solo && !s.pocket && (
                  <button type="button" className={styles.quiet} onClick={s.openPocket}>
                    {stall === 'afternoon' ? 'Stuck? Look at his note' : 'Stuck? Look in your pocket'}
                  </button>
                )}
                {phrase && (
                  <button
                    type="button"
                    className={styles.quiet}
                    onClick={() => s.sayForMe(phrase.id)}
                    aria-disabled={busy}
                  >
                    Can&apos;t talk now? Say it for me
                  </button>
                )}
              </>
            ) : (
              phrase && (
                <button type="button" className="button red" onClick={() => s.sayForMe(phrase.id)} aria-disabled={busy}>
                  {s.phase === 'thinking' ? scene.thinking : 'Say it for me'}
                </button>
              )
            )}
          </div>
        )}
      </section>
    </main>
  )
}
