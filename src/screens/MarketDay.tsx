'use client'

import Link from 'next/link'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { fetchDay, type Today as TodayInfo } from '@/data/api'
import { nextStop } from '@/data/progress'
import type { PlaceId } from '@/engine/types'
import { htmlLang, type Lang } from '@/voice/lang'
import { NAMES } from '@/voice/names'
import styles from './Market.module.css'

const Today = createContext<TodayInfo | undefined>(undefined)

/** Fetches the player's day once for the whole market. Until it arrives, or if it fails, only the first stall is open. */
export function MarketDay({ learn, children }: { learn: Lang; children: ReactNode }) {
  const [day, setDay] = useState<TodayInfo>()
  useEffect(() => {
    let current = true
    fetchDay(learn)
      .then((today) => current && setDay(today))
      .catch(() => {})
    return () => {
      current = false
    }
  }, [learn])
  return <Today value={day}>{children}</Today>
}

const NEXT_UP: Record<PlaceId, { why: string; href: string; label: string }> = {
  morning: { why: 'Manju anna has fresh tomatoes.', href: '/stall/morning', label: 'Continue: tomatoes' },
  noon: { why: "Bananas next. My phone won't last, though.", href: '/battery', label: 'Continue: bananas' },
  afternoon: { why: 'Manju anna needs his tea.', href: '/stall/afternoon', label: 'Continue: mind the stall' },
  evening: { why: 'One kilo left, and two of you want it.', href: '/stall/evening', label: 'Continue: closing time' },
}
const ALL_DONE = { why: 'You played the whole day. Tell your friends!', href: '/share', label: 'Show off my sticker' }

const upNext = (day: TodayInfo) => {
  const stop = nextStop(day)
  return stop ? NEXT_UP[stop] : ALL_DONE
}

export function Greeting({ home }: { home: Lang }) {
  const day = useContext(Today)
  return (
    <p>
      <b lang={htmlLang(home)}>{NAMES[home].hello}</b> {day && upNext(day).why}
    </p>
  )
}

/** One obvious thing to do for a player who is back. The space is kept while the day loads, so nothing jumps. */
export function NextUp() {
  const day = useContext(Today)
  const next = day && upNext(day)
  return (
    <div className={styles.next}>
      {next && (
        <Link className="button yellow" href={next.href}>
          {next.label}
        </Link>
      )}
    </div>
  )
}

export function StallStatus({ id, about }: { id: PlaceId; about: string }) {
  const bought = useContext(Today)?.[id]
  if (id === 'afternoon' && bought) return <p>You sold at ₹{bought.paid}</p>
  return (
    <p>
      {bought
        ? bought.paid > bought.asked
          ? `You paid ₹${bought.paid}`
          : `You paid ₹${bought.paid} of ₹${bought.asked}`
        : about}
    </p>
  )
}

export function StallAction({ id }: { id: PlaceId }) {
  const day = useContext(Today)
  if (id === 'morning') {
    return (
      <Link className={`button ${day?.morning ? 'plain' : 'red'}`} href="/stall/morning">
        {day?.morning ? 'Haggle again' : 'Start haggling'}
      </Link>
    )
  }
  if (id === 'afternoon') {
    if (!day?.noon && !day?.afternoon) return <p>Opens in the afternoon</p>
    return (
      <Link className={`button ${day.afternoon ? 'plain' : 'red'}`} href="/stall/afternoon">
        {day.afternoon ? 'Sell again' : 'Start selling'}
      </Link>
    )
  }
  if (id === 'evening') {
    if (!day?.noon && !day?.evening) return <p>Opens at closing time</p>
    return (
      <Link className={`button ${day.evening || !day.afternoon ? 'plain' : 'red'}`} href="/stall/evening">
        {day.evening ? 'Haggle again' : 'Go for it'}
      </Link>
    )
  }
  if (!day?.morning && !day?.noon) return <p>Opens at noon</p>
  return (
    <Link className={`button ${day.noon ? 'plain' : 'red'}`} href="/battery">
      {day.noon ? 'Haggle again' : 'Haggle alone'}
    </Link>
  )
}

export function BagLink() {
  const day = useContext(Today)
  return day?.morning || day?.noon || day?.afternoon || day?.evening ? (
    <Link href="/results">Today&apos;s bag</Link>
  ) : null
}

export function KhataLink() {
  const day = useContext(Today)
  if (!day) return null
  return day.guest ? <Link href="/signup">Save my progress</Link> : <Link href="/khata">My khata</Link>
}
