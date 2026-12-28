'use client'

import { useEffect, useState } from 'react'
import { Scale } from '@/art/Scale'
import { Seller } from '@/art/Seller'
import { homePack, learnPack, spokenLine } from '@/content'
import { play } from '@/engine/game'
import { startHaggle } from '@/engine/haggle'
import { STALLS } from '@/engine/stalls'
import type { GameState, Move } from '@/engine/types'
import { htmlLang } from '@/voice/lang'
import stall from './Stall.module.css'
import styles from './Welcome.module.css'

const learn = learnPack('kn')
const english = homePack('en')

type Frame = { state: GameState; words: string; meaning: string; you?: boolean }

/** One short haggle, worked out by the real game. */
function haggle(): Frame[] {
  let state: GameState = startHaggle(STALLS.morning)
  const seller = (line: Parameters<typeof spokenLine>[2]): Frame => ({
    state,
    words: spokenLine(learn, state, line),
    meaning: spokenLine(english, state, line),
  })
  const frames = [seller('open')]
  const turns: [string, Move][] = [
    ['ate', { kind: 'warmth' }],
    ['less', { kind: 'counter' }],
  ]
  for (const [id, move] of turns) {
    const words = learn.phrases.find((phrase) => phrase.id === id)!.text
    frames.push({ state, words, meaning: english.meanings[id], you: true })
    const next = play(state, move)
    state = next.state
    frames.push(seller(next.line))
  }
  return frames
}

const FRAMES = haggle()
const LAST = FRAMES.length - 1
const YOU_MS = 1700
const SELLER_MS = 2600

/** Shows what the game is before a word is read. It plays once and stops at the good price. */
export function Demo() {
  const [at, setAt] = useState(0)
  useEffect(() => {
    if (at === LAST) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(() => setAt(still ? LAST : at + 1), still ? 0 : FRAMES[at].you ? YOU_MS : SELLER_MS)
    return () => clearTimeout(timer)
  }, [at])

  const { state, words, meaning, you } = FRAMES[at]
  return (
    <div className={stall.stage} aria-hidden="true">
      <div className={stall.scene}>
        <div className={stall.glow} />
        <div className={stall.town} />
        <Seller className={stall.seller} mood={state.mood} talking={!you && at < LAST} />
        <div className={stall.counter} />
        <Scale className={stall.scale} price={state.price} ask={STALLS.morning.ask} fair={55} />
        <div className={stall.awning} />
        <div className={stall.charm} />
        <div key={at} className={`${stall.bubble} ${you ? styles.you : ''}`}>
          <p lang={htmlLang('kn')}>{words}</p>
          <p>{meaning}</p>
        </div>
      </div>
    </div>
  )
}
