'use client'

import Link from 'next/link'
import { Aunty } from '@/art/Aunty'
import { Scale } from '@/art/Scale'
import { Seller } from '@/art/Seller'
import { soundGuide } from '@/content'
import type { Pair } from '@/data/languages'
import styles from './Stall.module.css'
import { useStall } from './useStall'

const FAIR = 55

const Mic = () => (
  <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6">
    <rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="#fff" />
    <path d="M5 11 a7 7 0 0 0 14 0 M12 18 v3.5" strokeLinecap="round" />
  </svg>
)

const Speaker = () => (
  <svg
    aria-hidden="true"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.6"
  >
    <path d="M4 9.500H8L13 5V19L8 14.500H4Z" fill="currentColor" strokeLinejoin="round" />
    <path d="M16.500 9Q18.500 12 16.500 15M19.500 6.500Q23 12 19.500 17.500" strokeLinecap="round" />
  </svg>
)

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

export function Stall({ pair, resumeId }: { pair: Pair; resumeId?: string }) {
  const s = useStall('morning', pair, resumeId)
  const { state, phrase } = s
  const over = state?.status === 'deal' || state?.status === 'left'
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
    <main className={styles.screen}>
      <h1 className={styles.hidden}>Tomatoes from Manju anna</h1>
      <div className={styles.stage}>
        <div className={styles.scene}>
          <div className={styles.glow} />
          <div className={styles.town} />
          <svg aria-hidden="true" viewBox="0 0 220 170" className={styles.cloud} data-here={state?.secretFound}>
            <g className={styles.rain} stroke="#2467e8" strokeWidth="5" strokeLinecap="round">
              <path d="M40 90v16M80 100v16M120 88v16M160 100v16M60 130v16M100 136v16M140 128v16" />
            </g>
            <path d="M34 84A26 26 0 0 1 36 34A40 40 0 0 1 112 22A34 34 0 0 1 172 40A24 24 0 0 1 184 84Z" fill="#fff" />
            <path d="M34 84A26 26 0 0 1 14 62Q100 76 206 62A24 24 0 0 1 184 84Z" fill="#dce6fb" />
          </svg>
          <Seller className={styles.seller} mood={state?.mood} talking={s.talker === 'seller'} />
          <div className={styles.counter} />
          {state && <Scale className={styles.scale} price={state.price} ask={state.ask} fair={FAIR} />}
          <div className={styles.awning} />
          <div className={styles.charm} />
          {s.speech && (
            <div className={styles.bubble} aria-live="polite">
              <p lang={pair.learn}>{s.speech.learn}</p>
              {s.speech.home && <p lang={pair.home}>{s.speech.home}</p>}
            </div>
          )}
          {state?.secretFound && !over && (
            <p className={`pop ${styles.clue}`}>
              <span>Secret found: he wants to beat the rain</span>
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
        <div className={styles.call}>
          <h2>Sunita aunty is on the call</h2>
          <Battery percent={Math.max(2, 9 - 3 * (state?.turns ?? 0))} />
          <Aunty className={styles.aunty} talking={s.talker === 'aunty'} />
          <p lang={pair.home} className={styles.whisper}>
            {s.whisper}
          </p>
        </div>

        {over ? (
          <div className={`pop ${styles.end}`}>
            <h2>{state.status === 'deal' ? `You paid ₹${state.paid}` : 'No deal this time'}</h2>
            <p>
              {state.status === 'deal'
                ? `He asked for ₹${state.ask}.`
                : 'He packed up before the rain. Ask about his day first, then about the price.'}
            </p>
            <div className={styles.actions}>
              <button type="button" className="button plain" onClick={s.playAgain}>
                Again
              </button>
              <Link href="/market" className="button red">
                Back to the market
              </Link>
            </div>
          </div>
        ) : (
          <div className={styles.turn}>
            {phrase && (
              <div className={styles.phrase} data-said={s.said}>
                <div>
                  <p lang={pair.learn}>{phrase.text}</p>
                  <p lang={pair.home}>
                    <b>{soundGuide(phrase, pair.learn, pair.home)}</b> ({s.meaning})
                  </p>
                </div>
                <button type="button" aria-label="Hear it" className={`button ${styles.hear}`} onClick={s.hearPhrase}>
                  <Speaker />
                </button>
              </div>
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
                    'Manju anna is thinking'
                  ) : (
                    <>
                      <Mic />
                      Tap and say it
                    </>
                  )}
                </button>
                <button type="button" className={styles.quiet} onClick={s.sayForMe} aria-disabled={busy}>
                  Can&apos;t talk now? Say it for me
                </button>
              </>
            ) : (
              <button type="button" className="button red" onClick={s.sayForMe} aria-disabled={busy}>
                {s.phase === 'thinking' ? 'Manju anna is thinking' : 'Say it for me'}
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  )
}
