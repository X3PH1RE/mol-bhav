'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Aunty } from '@/art/Aunty'
import { Scale } from '@/art/Scale'
import { homePack, learnPack, soundGuide } from '@/content'
import type { Pair } from '@/data/languages'
import { STALLS } from '@/engine/stalls'
import { htmlLang } from '@/voice/lang'
import { wasHeard } from '@/voice/loudness'
import { play, stopAudio, unlockAudio } from '@/voice/player'
import { startRecording, type Recording } from '@/voice/recorder'
import { auntyClip, phraseClip } from '@/voice/recordings'
import { startRinging } from '@/voice/ring'
import phone from './Battery.module.css'
import styles from './Call.module.css'
import { Mic, Speaker } from './icons'

type Step = 'ringing' | 'hello' | 'mission' | 'practice' | 'ready' | 'no_mic'
type MicState = 'idle' | 'starting' | 'listening' | 'checking'

/** What aunty says at each step. Nobody has picked up yet while it rings. */
const LINES = { hello: 'hello', mission: 'mission', practice: 'ask_food', ready: 'ready' } as const
const PHRASE = 'ate'
const GOOD_PRICE = 55
const LONGEST_TRY_MS = 5000

const TITLES: Record<Step, string> = {
  ringing: 'Sunita aunty is calling',
  hello: 'Aunty knows every price here',
  mission: `Don't pay more than ₹${GOOD_PRICE}`,
  practice: 'Say it after her',
  ready: 'She can hear you',
  no_mic: 'No microphone, no problem',
}
const ABOUT: Record<Step, string> = {
  ringing: 'You are on your way to the market, and your phone rings.',
  hello: 'She stays on the phone and whispers what to say. You say it to the seller.',
  mission: `Manju anna will ask for ₹${STALLS.morning.ask} a kilo. That is too much for tomatoes.`,
  practice: 'Ask Manju anna if he has eaten. A little kindness brings the price down.',
  ready: 'Now say it to Manju anna, and get those tomatoes.',
  no_mic: "At the stall, tap a phrase and I'll say it for you.",
}

export function Call({ pair }: { pair: Pair }) {
  const [step, setStep] = useState<Step>('ringing')
  const [mic, setMic] = useState<MicState>('idle')
  const [talking, setTalking] = useState(false)
  const [notice, setNotice] = useState<string>()
  const recording = useRef<Recording>(undefined)
  const autoStop = useRef<ReturnType<typeof setTimeout>>(undefined)
  const gone = useRef(false)
  /** Goes up whenever she starts or stops, so an older line knows it is over. */
  const run = useRef(0)

  const home = homePack(pair.home)
  const learn = learnPack(pair.learn)
  const phrase = learn.phrases.find(({ id }) => id === PHRASE)!
  const line = step in LINES ? LINES[step as keyof typeof LINES] : undefined

  useEffect(() => (step === 'ringing' ? startRinging() : undefined), [step])

  useEffect(() => {
    gone.current = false
    return () => {
      gone.current = true
      clearTimeout(autoStop.current)
      recording.current?.cancel()
      stopAudio()
    }
  }, [])

  function quiet() {
    run.current++
    stopAudio()
    setTalking(false)
  }

  async function goTo(next: Step) {
    unlockAudio()
    quiet()
    setStep(next)
    setNotice(undefined)
    if (!(next in LINES)) return
    const mine = run.current
    setTalking(true)
    await play(auntyClip(pair.home, LINES[next as keyof typeof LINES]))
    if (run.current !== mine) return
    setTalking(false)
    if (next === 'practice') void play(phraseClip(pair.learn, PHRASE))
  }

  function hear() {
    quiet()
    void play(phraseClip(pair.learn, PHRASE))
  }

  async function finish() {
    clearTimeout(autoStop.current)
    const current = recording.current
    if (!current) return
    recording.current = undefined
    setMic('checking')
    const heard = await wasHeard((await current.stop()).clip)
    if (gone.current) return
    setMic('idle')
    if (heard) return void goTo('ready')
    setNotice("I couldn't hear you. Come closer and say it again.")
  }

  async function tapMic() {
    if (mic === 'listening') return finish()
    if (mic !== 'idle') return
    quiet()
    setNotice(undefined)
    setMic('starting')
    try {
      const started = await startRecording()
      // They left while the microphone was starting.
      if (gone.current) return started.cancel()
      recording.current = started
    } catch {
      if (gone.current) return
      setMic('idle')
      return void goTo('no_mic')
    }
    setMic('listening')
    autoStop.current = setTimeout(() => void finish(), LONGEST_TRY_MS)
  }

  const done = step === 'ready' || step === 'no_mic'

  return (
    <main className={`${phone.screen} ${styles.screen}`} data-step={step}>
      <div className={styles.side}>
        <div className={`${phone.phone} ${step === 'ringing' ? styles.ringing : ''}`}>
          <div className={phone.glass}>
            <div className={phone.call}>
              <Aunty className={phone.aunty} background="#5B8DF2" talking={talking} />
              <p>Sunita aunty</p>
            </div>
          </div>
        </div>
        <p lang={htmlLang(pair.home)} aria-live="polite" className={styles.bubble}>
          {line && home.aunty[line]}
        </p>
      </div>

      <div className={phone.words}>
        <div aria-live="polite" className={`${phone.title} ${styles.title}`}>
          <h1>{TITLES[step]}</h1>
          <p>{ABOUT[step]}</p>
        </div>

        {step === 'mission' && (
          <Scale className={styles.scale} price={STALLS.morning.ask} ask={STALLS.morning.ask} fair={GOOD_PRICE} />
        )}

        {step === 'practice' && (
          <div className={styles.phrase}>
            <div>
              <p lang={htmlLang(pair.learn)}>{phrase.text}</p>
              <p lang={htmlLang(pair.home)}>
                {soundGuide(phrase, pair.home)} ({home.meanings[PHRASE]})
              </p>
            </div>
            <button type="button" className={`button ${styles.hear}`} aria-label="Hear it" onClick={hear}>
              <Speaker />
            </button>
          </div>
        )}

        {step === 'practice' && (
          <p role="status" className={styles.notice}>
            {notice ?? 'Your browser will ask to use the microphone. Your voice is never saved.'}
          </p>
        )}

        <div className={styles.actions}>
          {step === 'ringing' && (
            <button type="button" className={`button ${styles.pickUp}`} onClick={() => goTo('hello')}>
              Pick up
            </button>
          )}
          {(step === 'hello' || step === 'mission') && (
            <button
              type="button"
              className="button yellow"
              onClick={() => goTo(step === 'hello' ? 'mission' : 'practice')}
            >
              Next
            </button>
          )}
          {step === 'practice' && (
            <button type="button" className="button red" onClick={tapMic}>
              {mic === 'listening' ? (
                'Listening'
              ) : mic === 'checking' ? (
                'One moment'
              ) : (
                <>
                  <Mic />
                  Tap and say it
                </>
              )}
            </button>
          )}
          {done ? (
            <Link href="/stall/morning" className="button red">
              Go to the stall
            </Link>
          ) : (
            <Link href="/stall/morning" className={styles.skip}>
              Skip the call
            </Link>
          )}
        </div>
      </div>
    </main>
  )
}
