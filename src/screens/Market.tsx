import Link from 'next/link'
import { Aunty } from '@/art/Aunty'
import auto from '@/art/auto.json'
import stalls from '@/art/stalls.json'
import type { Pair } from '@/data/languages'
import { NAMES } from '@/voice/names'
import { htmlLang } from '@/voice/lang'
import styles from './Market.module.css'
import { BagLink, Greeting, KhataLink, MarketDay, NextUp, StallAction, StallStatus } from './MarketDay'

const STOPS = [
  { id: 'morning', time: 'Morning', name: 'Tomatoes from Manju anna', about: 'Aunty whispers every line' },
  { id: 'noon', time: 'Noon', name: 'Bananas from Lakshmi akka', about: "Aunty's phone battery is low" },
  { id: 'afternoon', time: 'Afternoon', name: 'Mind the stall', about: 'A customer haggles with you' },
  { id: 'evening', time: 'Closing time', name: 'The last kilo', about: 'A rival wants it too' },
] as const

/** Our own artwork, exported from design/. */
const Drawing = ({ svg, ...rest }: { svg: string; viewBox: string; className: string }) => (
  <svg aria-hidden="true" {...rest} dangerouslySetInnerHTML={{ __html: svg }} />
)

export function Market({ pair }: { pair: Pair }) {
  return (
    <MarketDay learn={pair.learn}>
      <div className={styles.screen}>
        <header className={styles.header}>
          <Aunty className={styles.aunty} />
          <div className={styles.title}>
            <h1>Mol Bhav</h1>
            <Greeting home={pair.home} />
          </div>
          <nav>
            <BagLink />
            <KhataLink />
            <Link href="/languages" className={styles.languages}>
              Learning <span lang={htmlLang(pair.learn)}>{NAMES[pair.learn].name}</span> from{' '}
              <span lang={htmlLang(pair.home)}>{NAMES[pair.home].name}</span>
            </Link>
          </nav>
          <NextUp />
        </header>
        <main className={styles.day}>
          {STOPS.map((stop) => (
            <section key={stop.id} className={`${styles.stop} ${styles[stop.id]}`}>
              <div className={styles.words}>
                <p className={styles.time}>{stop.time}</p>
                <h2>{stop.name}</h2>
                <StallStatus id={stop.id} about={stop.about} />
              </div>
              <div className={styles.action}>
                <StallAction id={stop.id} />
              </div>
              <Drawing
                svg={stalls[stop.id === 'evening' ? 'night' : stop.id]}
                viewBox="0 -8 320 316"
                className={styles.stall}
              />
            </section>
          ))}
        </main>
        <div className={styles.road} aria-hidden="true">
          <Drawing svg={auto.auto} viewBox="8 12 224 168" className={styles.auto} />
        </div>
      </div>
    </MarketDay>
  )
}
