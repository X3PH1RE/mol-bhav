'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { shareBest } from '@/data/api'
import type { Pair } from '@/data/languages'
import { STALLS } from '@/engine/stalls'
import { englishName } from '@/voice/names'
import styles from './Share.module.css'

const FILE_NAME = 'mol-bhav.png'

type Card = { link: string; boast: string; picture: File; src: string }

async function makeCard(pair: Pair): Promise<Card | null> {
  const challenge = await shareBest(pair.learn)
  if (!challenge) return null
  const link = `${location.origin}/c/${challenge.code}`
  const response = await fetch(`${link}/card`)
  if (!response.ok) throw new Error(`Could not draw the card: ${response.status}`)
  // Fetched before it is needed: phones only open their share menu straight after a tap.
  const picture = new File([await response.blob()], FILE_NAME, { type: 'image/png' })
  const boast = `I haggled in ${englishName(challenge.lang)} and paid ₹${challenge.paid}, not ₹${STALLS[challenge.stall].ask}`
  return { link, boast, picture, src: URL.createObjectURL(picture) }
}

export function Share({ pair }: { pair: Pair }) {
  const [card, setCard] = useState<Card | null>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [copied, setCopied] = useState(false)
  const [notice, setNotice] = useState<string>()

  useEffect(() => {
    let current = true
    let src: string | undefined
    makeCard(pair)
      .then((made) => {
        src = made?.src
        if (current) setCard(made)
        else if (src) URL.revokeObjectURL(src)
      })
      .catch(() => current && setFailed(true))
    return () => {
      current = false
      if (src) URL.revokeObjectURL(src)
    }
  }, [pair, attempt])

  const share = async ({ boast, link, picture }: Card) => {
    // Some apps drop a separate link when there is a picture, so it goes in the words.
    const text = `${boast}. Same seller, same secret. Can you beat me? ${link}`
    const files = [picture]
    try {
      await navigator.share(navigator.canShare?.({ files }) ? { text, files } : { text })
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      setNotice('The share menu did not open. Copy the link instead.')
    }
  }

  const copy = async ({ link }: Card) => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
    } catch {
      setNotice(`Copy this link: ${link}`)
    }
  }

  if (failed || card === null) {
    return (
      <main className={`${styles.screen} ${styles.empty}`}>
        <h1>{failed ? 'Your card did not arrive' : 'Nothing to show off yet'}</h1>
        <p>
          {failed
            ? 'Check your connection. Your sticker is safe.'
            : 'Bring a price down today and it will appear here.'}
        </p>
        {failed ? (
          <button
            type="button"
            className="button yellow"
            onClick={() => {
              setFailed(false)
              setAttempt(attempt + 1)
            }}
          >
            Try again
          </button>
        ) : (
          <Link href="/market" className="button yellow">
            To the market
          </Link>
        )}
      </main>
    )
  }

  return (
    <main className={styles.screen}>
      <h1>Show it off</h1>
      <div className={styles.card}>
        {card ? (
          // eslint-disable-next-line @next/next/no-img-element -- Already in memory, so there is nothing to optimise.
          <img src={card.src} alt={card.boast} width={1080} height={1350} className="pop" />
        ) : (
          <p role="status">Drawing your card</p>
        )}
      </div>
      <div className={styles.actions}>
        {card && 'share' in navigator && (
          <button type="button" className="button yellow" onClick={() => share(card)}>
            Share with friends
          </button>
        )}
        {card && (
          <div className={styles.row}>
            <a href={card.src} download={FILE_NAME} className="button">
              Save image
            </a>
            <button type="button" className="button" onClick={() => copy(card)}>
              {copied ? 'Link copied' : 'Copy link'}
            </button>
          </div>
        )}
        <p role="status" className={styles.notice}>
          {notice}
        </p>
        <Link href="/results" className={styles.back}>
          Back
        </Link>
      </div>
    </main>
  )
}
