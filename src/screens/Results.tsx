'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { StickerOnTomato } from '@/art/Sticker'
import { fetchDay } from '@/data/api'
import type { Pair } from '@/data/languages'
import { saved, verdict, type Day } from '@/data/progress'
import { STALLS } from '@/engine/stalls'
import styles from './Results.module.css'

const VERDICTS: Record<ReturnType<typeof verdict>, string> = {
  solo_better: 'Your better price came without aunty.',
  level: 'You did as well alone as you did with aunty.',
  aunty_better: 'Aunty still gets the better price. Next time, ask about the bananas before the money.',
  half_day: 'One stall down. Lakshmi akka is waiting, and aunty will not be there to help.',
  empty: 'Nothing in your bag yet. Manju anna has fresh tomatoes.',
}

function Purchase({ label, bought, color }: { label: string; bought: NonNullable<Day['noon']>; color: string }) {
  return (
    <div className={styles.purchase}>
      <p>
        <span>{label}</span> <b>₹{bought.paid}</b>
      </p>
      <div className={styles.bar} aria-hidden="true">
        <div style={{ width: `${(100 * bought.paid) / bought.asked}%`, background: color }} />
      </div>
      <small>Asked ₹{bought.asked}</small>
    </div>
  )
}

export function Results({ pair }: { pair: Pair }) {
  const [day, setDay] = useState<Day>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    fetchDay(pair.learn)
      .then((today) => current && setDay(today))
      .catch(() => current && setFailed(true))
    return () => {
      current = false
    }
  }, [pair.learn, attempt])

  const total = day ? saved(day) : 0
  const outcome = day && verdict(day)
  const gossiped = day?.noon && day.noon.asked > STALLS.noon.ask

  return (
    <main className={styles.screen}>
      <div className={styles.stage}>
        {day && <StickerOnTomato saved={total} lang={pair.learn} className={styles.prize} />}
      </div>
      <section className={styles.panel}>
        {failed && (
          <>
            <h1>Your bag is stuck</h1>
            <p>Check your connection. Everything you bought is saved.</p>
            <button
              type="button"
              className="button red"
              onClick={() => {
                setFailed(false)
                setAttempt(attempt + 1)
              }}
            >
              Try again
            </button>
          </>
        )}
        {day && outcome && (
          <>
            <div>
              <h1>
                {outcome === 'empty' ? 'Your bag is empty' : total > 0 ? `You saved ₹${total}` : 'You paid full price'}
              </h1>
              <p>{VERDICTS[outcome]}</p>
            </div>
            {day.morning && <Purchase label="Tomatoes, with aunty" bought={day.morning} color="var(--blue)" />}
            {day.noon && (
              <Purchase
                label={day.noon.helped ? 'Bananas, with a look in your pocket' : 'Bananas, on your own'}
                bought={day.noon}
                color="var(--tomato)"
              />
            )}
            {gossiped && (
              <p className={styles.note}>
                She started at ₹{day.noon!.asked} because Manju anna told her you overpaid. The usual price is ₹
                {STALLS.noon.ask}, so that is what we count from.
              </p>
            )}
            <div className={styles.actions}>
              {outcome === 'half_day' && !day.noon ? (
                <Link href="/battery" className="button red">
                  Next stall
                </Link>
              ) : (
                <Link href="/market" className="button red">
                  {outcome === 'empty' ? 'To the market' : 'Keep playing'}
                </Link>
              )}
            </div>
          </>
        )}
      </section>
    </main>
  )
}
