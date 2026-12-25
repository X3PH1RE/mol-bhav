'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Aunty } from '@/art/Aunty'
import { Seller } from '@/art/Seller'
import { ensurePlayer } from '@/data/browser'
import { choose, DEFAULT_PAIR, pairCookie } from '@/data/languages'
import { LANGS, type Lang } from '@/voice/lang'
import { NAMES } from '@/voice/names'
import styles from './Languages.module.css'

function Tiles({ chosen, onPick }: { chosen: Lang; onPick: (lang: Lang) => void }) {
  return (
    <div className={styles.tiles}>
      {LANGS.map((lang) => (
        <button
          key={lang}
          type="button"
          className={`button ${styles.tile}`}
          aria-pressed={lang === chosen}
          onClick={() => onPick(lang)}
        >
          <span lang={lang}>{NAMES[lang].name}</span>
        </button>
      ))}
    </div>
  )
}

export function Languages() {
  const router = useRouter()
  const [pair, setPair] = useState(DEFAULT_PAIR)
  const { home, learn } = pair
  const [step, setStep] = useState<1 | 2>(1)

  const enter = () => {
    document.cookie = pairCookie(pair)
    // The stall waits for this and handles a failure, so there is no need to hold the player here.
    ensurePlayer().catch(() => {})
    router.push('/market')
  }

  return (
    <main className={styles.screen} data-step={step}>
      <section className={styles.home}>
        <div className={styles.greeting}>
          <Aunty className={styles.face} background="#5B8DF2" />
          <p lang={home} className={styles.hello}>
            {NAMES[home].hello}
          </p>
        </div>
        <h1>I&apos;m comfortable in</h1>
        <Tiles chosen={home} onPick={(lang) => setPair(choose(pair, 'home', lang))} />
        <button type="button" className={`button yellow ${styles.next}`} onClick={() => setStep(2)}>
          Next
        </button>
        <Link href="/khata" className={styles.khata}>
          Open my khata
        </Link>
      </section>
      <section className={styles.learn}>
        <div className={styles.greeting}>
          <div className={`${styles.face} ${styles.seller}`}>
            <Seller />
          </div>
          <p lang={learn} className={styles.hello}>
            {NAMES[learn].hello}
          </p>
        </div>
        <h2>I want to haggle in</h2>
        <Tiles chosen={learn} onPick={(lang) => setPair(choose(pair, 'learn', lang))} />
        <div className={styles.enter}>
          <button type="button" className={`button plain ${styles.back}`} onClick={() => setStep(1)}>
            Back
          </button>
          <button type="button" className="button red" onClick={enter}>
            Enter the market
          </button>
        </div>
      </section>
    </main>
  )
}
