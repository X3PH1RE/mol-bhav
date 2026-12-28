'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Aunty } from '@/art/Aunty'
import { Sticker } from '@/art/Sticker'
import { homePack } from '@/content'
import { fetchKhata, type OpenKhata } from '@/data/api'
import { totals } from '@/data/khata'
import type { Pair } from '@/data/languages'
import { htmlLang } from '@/voice/lang'
import { emailCodes, SaveForm } from './SaveForm'
import styles from './Signup.module.css'

const count = (n: number, thing: string) => `${n} ${thing}${n === 1 ? '' : 's'}`

export function Signup({ pair, fromGoogle }: { pair: Pair; fromGoogle: boolean }) {
  const router = useRouter()
  const [khata, setKhata] = useState<OpenKhata | 'unknown'>()

  useEffect(() => {
    let current = true
    fetchKhata(pair)
      .then((found) => {
        if (!current) return
        if (found.guest) setKhata(found)
        else router.replace('/khata')
      })
      // Signing in may still work, so offer it without the summary.
      .catch(() => current && setKhata('unknown'))
    return () => {
      current = false
    }
  }, [pair, router])

  const earned = khata && khata !== 'unknown' && khata.phrases.length > 0 ? khata : undefined
  const amounts = earned && totals(earned)

  return (
    <main className={styles.screen}>
      <div className={styles.greeting}>
        <Aunty className={styles.face} background="#5B8DF2" />
        <p lang={htmlLang(pair.home)}>{homePack(pair.home).aunty.signup}</p>
      </div>
      <section className={styles.sheet}>
        {khata && (
          <>
            <div>
              <h1>{earned ? 'Save your progress' : 'Open your khata'}</h1>
              <p>
                {earned
                  ? 'Open a khata to keep what you earned as a guest.'
                  : 'Sign in to pick up where you left off, or start a new one.'}
              </p>
            </div>
            {earned && amounts && (
              <div className={styles.earned}>
                {earned.stickers.length > 0 && (
                  <svg viewBox="-106 -106 216 220" aria-hidden="true">
                    <Sticker saved={amounts.first_bargain || amounts.solo} lang={earned.pair.learn} />
                  </svg>
                )}
                <ul>
                  {earned.stickers.length > 0 && <li>{count(earned.stickers.length, 'sticker')}</li>}
                  <li>{count(earned.phrases.length, 'phrase')}</li>
                  {amounts.saved > 0 && <li>₹{amounts.saved} saved</li>}
                </ul>
              </div>
            )}
            <SaveForm
              problem={
                fromGoogle
                  ? `Google did not finish signing you in. Try again${emailCodes() ? ', or use your email' : ''}.`
                  : undefined
              }
            />
            <Link href="/" className={styles.later}>
              Not now
            </Link>
          </>
        )}
      </section>
    </main>
  )
}
