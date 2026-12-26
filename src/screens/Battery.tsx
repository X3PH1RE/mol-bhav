'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Aunty } from '@/art/Aunty'
import { homePack, learnPack } from '@/content'
import { NEW_PHRASE, POCKETS } from '@/content/coach'
import type { Pair } from '@/data/languages'
import { play, stopAudio, unlockAudio } from '@/voice/player'
import { auntyClip, phraseClip } from '@/voice/recordings'
import { htmlLang } from '@/voice/lang'
import styles from './Battery.module.css'
import { EmptyBattery, Speaker } from './icons'

/** Long enough to read her last words if there is no sound. */
const LAST_WORDS_MS = 3200

export function Battery({ pair }: { pair: Pair }) {
  const [dead, setDead] = useState(false)
  const run = useRef(0)
  const home = homePack(pair.home)
  const learn = learnPack(pair.learn)

  const ring = useCallback(async () => {
    const mine = ++run.current
    await Promise.all([
      play(auntyClip(pair.home, 'battery')),
      new Promise((resolve) => setTimeout(resolve, LAST_WORDS_MS)),
    ])
    if (run.current === mine) setDead(true)
  }, [pair.home])

  const hangUp = useCallback(() => {
    run.current++
    stopAudio()
  }, [])

  useEffect(() => {
    void ring()
    return hangUp
  }, [ring, hangUp])

  const replay = () => {
    unlockAudio()
    setDead(false)
    void ring()
  }

  return (
    <main className={styles.screen}>
      <div className={styles.phone}>
        <div className={styles.glass}>
          <div className={styles.call} data-dead={dead}>
            <Aunty className={styles.aunty} background="#5B8DF2" talking={!dead} />
            <p lang={htmlLang(pair.home)}>{home.aunty.battery}</p>
          </div>
          {dead && <EmptyBattery className={`pop ${styles.empty}`} />}
        </div>
      </div>

      <div className={styles.words}>
        <div aria-live="polite" className={styles.title}>
          <h1>{dead ? "Aunty's battery died" : 'Aunty has 1% left'}</h1>
          <p>
            {dead
              ? 'Lakshmi akka is waiting, and nobody is whispering now. You have three phrases, and a new one to try.'
              : 'She is about to tell you the most important thing.'}
          </p>
        </div>
        <ul className={styles.phrases}>
          {POCKETS.noon.map((id) => {
            const phrase = learn.phrases.find((p) => p.id === id)!
            return (
              <li key={id}>
                <button type="button" onClick={() => void play(phraseClip(pair.learn, id))} disabled={!dead}>
                  <b lang={htmlLang(pair.learn)}>{phrase.text}</b>
                  {id === NEW_PHRASE && <mark>New</mark>}
                  <span lang={htmlLang(pair.home)}>{home.meanings[id]}</span>
                  <Speaker />
                </button>
              </li>
            )
          })}
        </ul>
        <div className={styles.actions}>
          <button type="button" className={`button ${styles.replay}`} onClick={replay}>
            Replay
          </button>
          <Link href="/stall/noon" className="button yellow">
            Haggle alone
          </Link>
        </div>
      </div>
    </main>
  )
}
