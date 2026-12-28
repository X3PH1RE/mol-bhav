import Link from 'next/link'
import { Logo } from '@/art/Logo'
import { Demo } from './Demo'
import stall from './Stall.module.css'
import styles from './Welcome.module.css'

export function Welcome() {
  return (
    <main className={stall.screen} data-stall="morning">
      <Demo />
      <section className={styles.panel}>
        <div className={styles.name}>
          <Logo className={styles.logo} />
          <h1>Mol Bhav</h1>
        </div>
        <p className={styles.about}>Learn a new Indian language by haggling for vegetables, out loud.</p>
        <div className={styles.actions}>
          <Link href="/languages" className="button red">
            Start
          </Link>
          <Link href="/signup" className={styles.account}>
            I already have an account
          </Link>
        </div>
      </section>
    </main>
  )
}
