'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { Aunty } from '@/art/Aunty'
import { Seller } from '@/art/Seller'
import { ensurePlayer } from '@/data/browser'
import { choose, pairCookie, type Pair } from '@/data/languages'
import { htmlLang, LANGS, type Lang } from '@/voice/lang'
import { englishName, NAMES } from '@/voice/names'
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
          <span lang={htmlLang(lang)}>{NAMES[lang].name}</span>
        </button>
      ))}
    </div>
  )
}

type Side = keyof Pair
type Props = {
  /** The languages no native speaker has checked yet. */
  drafts: Lang[]
  current: Pair
  /** They have played before, so they only came to change this. */
  returning: boolean
}

export function Languages({ drafts, current, returning }: Props) {
  const router = useRouter()
  const [pair, setPair] = useState(current)
  const { home, learn } = pair
  /** A phone has room for one list at a time. */
  const [open, setOpen] = useState<Side>('home')
  const learnTitle = useRef<HTMLHeadingElement>(null)

  const pickHome = (lang: Lang) => {
    setPair(choose(pair, 'home', lang))
    setOpen('learn')
    // On a phone the button they pressed is about to disappear.
    if (matchMedia('(max-width: 799px)').matches) learnTitle.current?.focus({ preventScroll: true })
  }

  const enter = () => {
    document.cookie = pairCookie(pair)
    // The stall waits for this and handles a failure, so there is no need to hold the player here.
    ensurePlayer().catch(() => {})
    router.push(returning ? '/market' : '/call')
  }

  const change = (side: Side) => (
    <button
      type="button"
      className={styles.change}
      aria-label={`Change ${NAMES[pair[side]].name}`}
      onClick={() => setOpen(side)}
    >
      <span lang={htmlLang(pair[side])}>{NAMES[pair[side]].name}</span>
      <svg aria-hidden="true" width="18" height="12" viewBox="0 0 18 12" fill="none">
        <path d="M2 2L9 9L16 2" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )

  return (
    <main className={styles.screen} data-open={open}>
      <section className={styles.home} aria-labelledby="speak">
        <div className={styles.greeting}>
          <Aunty className={styles.face} background="#5B8DF2" />
          <p lang={htmlLang(home)} className={styles.hello}>
            {NAMES[home].hello}
          </p>
        </div>
        <h1 id="speak">I speak</h1>
        {change('home')}
        <Tiles chosen={home} onPick={pickHome} />
      </section>
      <section className={styles.learn} aria-labelledby="learn">
        <div className={styles.greeting}>
          <div className={`${styles.face} ${styles.seller}`}>
            <Seller />
          </div>
          <p lang={htmlLang(learn)} className={styles.hello}>
            {NAMES[learn].hello}
          </p>
        </div>
        <h2 id="learn" ref={learnTitle} tabIndex={-1}>
          Teach me
        </h2>
        {change('learn')}
        <Tiles chosen={learn} onPick={(lang) => setPair(choose(pair, 'learn', lang))} />
        <p className={styles.beta} aria-live="polite">
          {drafts.includes(learn) && `${englishName(learn)} is in beta. A native speaker is yet to check it.`}
        </p>
      </section>
      <div className={styles.enter}>
        <button type="button" className="button red" onClick={enter}>
          {returning ? 'Save' : 'Go to the market'}
        </button>
      </div>
    </main>
  )
}
