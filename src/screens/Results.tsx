'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { StickerOnTomato } from '@/art/Sticker'
import { fetchDay, type Today } from '@/data/api'
import type { Pair } from '@/data/languages'
import { saved, verdict, type Day } from '@/data/progress'
import { openingAsk } from '@/engine/gossip'
import { COST, profit } from '@/engine/sell'
import { STALLS } from '@/engine/stalls'
import styles from './Results.module.css'
import { SaveForm } from './SaveForm'

const VERDICTS: Record<ReturnType<typeof verdict>, string> = {
  solo_better: 'Your better price came without aunty.',
  level: 'You did as well without aunty as you did with her.',
  aunty_better: 'Aunty still gets the better price. Next time, ask about the bananas before the money.',
  half_day: 'One stall down. Lakshmi akka is waiting, and aunty will not be there to help.',
  empty: 'Nothing in your bag yet. Manju anna has fresh tomatoes.',
}

function earned(paid: number) {
  const made = profit(paid)
  if (made === 0) return `Cost ₹${COST}, so you made nothing`
  return `Cost ₹${COST}, so you ${made > 0 ? 'made' : 'lost'} ₹${Math.abs(made)}`
}

type PurchaseProps = { label: string; bought: NonNullable<Day['noon']>; color: string; note?: string }

function Purchase({ label, bought, color, note = `Asked ₹${bought.asked}` }: PurchaseProps) {
  return (
    <div className={styles.purchase}>
      <p>
        <span>{label}</span> <b>₹{bought.paid}</b>
      </p>
      <div className={styles.bar} aria-hidden="true">
        <div style={{ width: `${Math.min(100, (100 * bought.paid) / bought.asked)}%`, background: color }} />
      </div>
      <small>{note}</small>
    </div>
  )
}

export function Results({ pair }: { pair: Pair }) {
  const [day, setDay] = useState<Today>()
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
  /** The last kilo is a win rather than a bargain, so it has no price for a friend to beat. */
  const canShow = day && saved({ ...day, evening: null }) > 0
  const bought = day && (day.morning ?? day.noon ?? day.evening)
  const outcome = day && verdict(day)
  const halfway = outcome === 'half_day' && !day?.noon
  const saving = day?.guest && outcome !== 'empty'
  const gossiped =
    day?.noon && day.noon.asked > STALLS.noon.ask && openingAsk(STALLS.noon, day.morning?.paid) > STALLS.noon.ask

  return (
    <main className={styles.screen}>
      <div className={styles.stage}>
        {day && <StickerOnTomato saved={total} lang={pair.learn} className={styles.prize} />}
        {canShow && (
          <Link href="/share" className={`button ${styles.show}`}>
            Show off my sticker
          </Link>
        )}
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
                {outcome === 'empty'
                  ? 'Your bag is empty'
                  : total > 0
                    ? `You saved ₹${total}`
                    : bought
                      ? 'You paid full price'
                      : 'You minded the stall'}
              </h1>
              <p>
                {outcome === 'half_day' && !day.morning
                  ? 'Manju anna has tomatoes too, and aunty whispers every line at his stall.'
                  : VERDICTS[outcome]}
              </p>
            </div>
            {day.morning && <Purchase label="Tomatoes, with aunty" bought={day.morning} color="var(--blue)" />}
            {day.noon && (
              <Purchase
                label={day.noon.helped ? 'Bananas, with a look in your pocket' : 'Bananas, on your own'}
                bought={day.noon}
                color="var(--tomato)"
              />
            )}
            {day.afternoon && (
              <Purchase
                label="A kilo you sold"
                bought={day.afternoon}
                color="var(--marigold)"
                note={earned(day.afternoon.paid)}
              />
            )}
            {day.evening && (
              <Purchase
                label="The last kilo, ahead of a rival"
                bought={day.evening}
                color="var(--leaf)"
                note={`Usual price ₹${day.evening.asked}`}
              />
            )}
            {gossiped && (
              <p className={styles.note}>
                She started at ₹{day.noon!.asked} because Manju anna told her you overpaid. The usual price is ₹
                {STALLS.noon.ask}, so that is what we count from.
              </p>
            )}
            <div className={styles.actions}>
              {halfway && (
                <Link href={day.morning ? '/battery' : '/stall/morning'} className="button red">
                  Next stall
                </Link>
              )}
              {saving && (
                <Link href="/signup" className={`button ${halfway ? 'plain' : 'red'} ${styles.phoneOnly}`}>
                  Save my progress
                </Link>
              )}
              {!halfway && (
                <Link href="/market" className={`button ${saving ? 'plain' : 'red'}`}>
                  {outcome === 'empty' ? 'To the market' : saving ? 'Keep playing as a guest' : 'Keep playing'}
                </Link>
              )}
            </div>
            {saving && (
              <div className={styles.save}>
                <h2>Save your progress in a khata</h2>
                <p>
                  {day.stickers.length === 0
                    ? 'The phrases you practised come with you.'
                    : total > 0
                      ? `Your sticker, phrases and ₹${total} come with you.`
                      : 'Your sticker and phrases come with you.'}
                </p>
                <SaveForm />
              </div>
            )}
          </>
        )}
      </section>
    </main>
  )
}
