'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Sticker } from '@/art/Sticker'
import { Tomato } from '@/art/Tomato'
import { learnPack } from '@/content'
import { signOut } from '@/data/account'
import { collectGuest, deleteKhata, fetchKhata, type OpenKhata } from '@/data/api'
import { phraseStatus, streak, totals, week } from '@/data/khata'
import { NO_PAIR_COOKIE, type Pair } from '@/data/languages'
import { NAMES } from '@/voice/names'
import { htmlLang } from '@/voice/lang'
import styles from './Khata.module.css'

const SLOTS = [
  { id: 'first_bargain', name: 'First bargain' },
  { id: 'solo', name: 'Going solo' },
  { id: 'stall', name: 'Mind the stall' },
  { id: 'rival', name: 'Beat the rival' },
] as const

function Stickers({ khata }: { khata: OpenKhata }) {
  const amounts = totals(khata)
  return (
    <ul className={styles.stickers}>
      {SLOTS.map(({ id, name }) => {
        const kind = khata.stickers.find((earned) => earned === id)
        const amount = kind && kind !== 'rival' ? amounts[kind] : 0
        const label = !kind ? `${name}, not earned yet` : amount ? `${name}, ₹${amount}` : name
        return (
          <li key={id}>
            <svg viewBox="-108 -108 220 222" role="img" aria-label={label}>
              {kind ? (
                <Sticker kind={kind} saved={amount} lang={khata.pair.learn} />
              ) : (
                <circle r="84" fill="none" stroke="#B9A8CB" strokeWidth="4" strokeDasharray="11 9" />
              )}
            </svg>
            <p aria-hidden="true">{name}</p>
          </li>
        )
      })}
    </ul>
  )
}

function Pages({ khata }: { khata: OpenKhata }) {
  const { learn } = khata.pair
  const run = streak(khata.days, khata.today)
  const pack = learnPack(learn)
  const known = [...pack.phrases, ...pack.selling]
  const phrases = khata.phrases.flatMap(({ id, days }) => {
    const phrase = known.find((each) => each.id === id)
    return phrase ? [{ id, text: phrase.text, status: phraseStatus(days) }] : []
  })
  return (
    <div className={styles.book}>
      <section className={styles.page}>
        <div className={styles.saved}>
          <h2>Saved so far</h2>
          <b>₹{totals(khata).saved}</b>
        </div>
        <div>
          <h2>{run === 0 ? 'Come today to start a run' : `${run} market ${run === 1 ? 'day' : 'days'} in a row`}</h2>
          <ol className={styles.week}>
            {week(khata.days, khata.today).map(({ day, name, played }) => (
              <li key={day}>
                {played ? (
                  <Tomato />
                ) : (
                  <svg viewBox="0 0 40 40" aria-hidden="true">
                    <circle cx="20" cy="21" r="15" fill="none" stroke="#B9A8CB" strokeWidth="3" strokeDasharray="4 4" />
                  </svg>
                )}
                {name}
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h2>Phrases</h2>
          {phrases.length === 0 && <p>Each phrase you say at a stall is written here.</p>}
          <ul className={styles.phrases}>
            {phrases.map(({ id, text, status }) => (
              <li key={id}>
                <b lang={htmlLang(learn)}>{text}</b>
                <span className={styles[status]}>{status === 'know' ? 'Know it' : 'Practise today'}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className={styles.page}>
        <h2>Stickers</h2>
        <Stickers khata={khata} />
      </section>
    </div>
  )
}

/** Signing out, or deleting everything after asking once more. */
function Leave() {
  const router = useRouter()
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const leave = async (remove: boolean) => {
    setBusy(true)
    setFailed(false)
    try {
      if (remove) await deleteKhata()
      await signOut()
      document.cookie = NO_PAIR_COOKIE
      router.push('/')
    } catch {
      setFailed(true)
      setBusy(false)
    }
  }

  return (
    <div className={styles.leave}>
      {asking ? (
        <>
          <p>This deletes your account, stickers and savings for good.</p>
          <button type="button" disabled={busy} onClick={() => leave(true)}>
            Delete everything
          </button>
          <button type="button" disabled={busy} onClick={() => setAsking(false)}>
            Keep it
          </button>
        </>
      ) : (
        <>
          <button type="button" disabled={busy} onClick={() => leave(false)}>
            Sign out
          </button>
          <button type="button" disabled={busy} onClick={() => setAsking(true)}>
            Delete my khata
          </button>
        </>
      )}
      {failed && <p role="alert">That did not go through. Check your connection and try again.</p>}
    </div>
  )
}

export function Khata({ pair }: { pair: Pair }) {
  const router = useRouter()
  const [khata, setKhata] = useState<OpenKhata>()
  const [waiting, setWaiting] = useState(false)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    const open = async () => {
      const collected = await collectGuest()
      const found = await fetchKhata(pair)
      if (!current) return
      if (found.guest) return router.replace('/signup')
      setWaiting(!collected)
      setKhata(found)
    }
    open().catch(() => current && setFailed(true))
    return () => {
      current = false
    }
  }, [pair, router, attempt])

  const retry = () => {
    setFailed(false)
    setAttempt(attempt + 1)
  }
  const firstName = khata?.name?.trim().split(/\s+/)[0]

  return (
    <main className={styles.screen}>
      {failed && !khata && (
        <div className={styles.stuck}>
          <h1>Your khata will not open</h1>
          <p>Check your connection. Everything in it is safe.</p>
          <button type="button" className="button yellow" onClick={retry}>
            Try again
          </button>
        </div>
      )}
      {khata && (
        <>
          <header className={styles.header}>
            <h1>{firstName ? `${firstName}'s khata` : 'Your khata'}</h1>
            <p>
              Learning <span lang={htmlLang(khata.pair.learn)}>{NAMES[khata.pair.learn].name}</span>
            </p>
          </header>
          {waiting && (
            <div className={styles.waiting}>
              <p>What you earned as a guest is not here yet.</p>
              <button type="button" onClick={retry}>
                Bring it over
              </button>
            </div>
          )}
          <Pages khata={khata} />
          <footer className={styles.footer}>
            <p>Manju anna kept the good tomatoes for you today.</p>
            <Link href="/market" className="button yellow">
              Go to today&apos;s market
            </Link>
          </footer>
          <Leave />
        </>
      )}
    </main>
  )
}
