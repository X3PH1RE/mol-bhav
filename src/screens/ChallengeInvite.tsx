'use client'

import Link from 'next/link'
import { StickerOnTomato } from '@/art/Sticker'
import type { Challenge } from '@/data/challenge'
import { pairCookie, type Pair } from '@/data/languages'
import { STALLS } from '@/engine/stalls'
import { NAMES } from '@/voice/names'
import { htmlLang } from '@/voice/lang'
import styles from './Results.module.css'

const BOUGHT = { morning: 'tomatoes from Manju anna', noon: 'bananas from Lakshmi akka' }
const HELP = {
  morning: 'Aunty is on the phone, and whispers every line.',
  noon: "Aunty's phone is off, but there are phrases in your pocket if you get stuck.",
}

/** What a friend sees when they open a shared link. */
export function ChallengeInvite({ challenge, pair }: { challenge: Challenge | null; pair: Pair }) {
  const saved = challenge ? STALLS[challenge.stall].ask - challenge.paid : 0
  return (
    <main className={styles.screen}>
      <div className={styles.stage}>
        <StickerOnTomato saved={saved} lang={pair.learn} className={styles.prize} />
      </div>
      <section className={styles.panel}>
        {challenge ? (
          <>
            <div>
              <h1>Can you beat ₹{challenge.paid}?</h1>
              <p>
                Your friend haggled out loud in{' '}
                <span lang={htmlLang(challenge.lang)}>{NAMES[challenge.lang].name}</span> and got{' '}
                {BOUGHT[challenge.stall]} for ₹{challenge.paid}. Same seller, same opening price. The lower price wins.
              </p>
            </div>
            <p className={styles.note}>{HELP[challenge.stall]}</p>
            <div className={styles.actions}>
              <Link
                href={`/stall/${challenge.stall}?c=${challenge.code}`}
                className="button red"
                onClick={() => {
                  document.cookie = pairCookie(pair)
                }}
              >
                Take the challenge
              </Link>
              <Link href="/" className="button plain">
                Learn the ropes first
              </Link>
            </div>
          </>
        ) : (
          <>
            <div>
              <h1>This challenge has packed up</h1>
              <p>The link is old or not quite right, but the market is open. Learn a language by haggling, out loud.</p>
            </div>
            <div className={styles.actions}>
              <Link href="/" className="button red">
                Start haggling
              </Link>
            </div>
          </>
        )}
      </section>
    </main>
  )
}
