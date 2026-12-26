'use client'

import Link from 'next/link'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { fetchDay, type Today as TodayInfo } from '@/data/api'
import type { PlaceId } from '@/engine/types'
import type { Lang } from '@/voice/lang'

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
