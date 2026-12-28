'use client'

import { useRouter } from 'next/navigation'
import { useId, useState, type SubmitEvent } from 'react'
import { AccountProblem, continueWithGoogle, enterCode, OFFLINE, sendCode, type CodeFor } from '@/data/account'
import styles from './SaveForm.module.css'

type Props = { problem?: string }

/** Codes only reach players once an email service is set up, so until then they are not offered. */
export const emailCodes = () => process.env.NEXT_PUBLIC_EMAIL_CODES === 'on'

/** Sign in with Google or an emailed code. A guest keeps everything they have earned either way. */
export function SaveForm({ problem: firstProblem }: Props) {
  const router = useRouter()
  const id = useId()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [codeFor, setCodeFor] = useState<CodeFor>()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState(firstProblem)

  const attempt = async (action: () => Promise<void>) => {
    setBusy(true)
    setProblem(undefined)
    try {
      await action()
    } catch (error) {
      setProblem(error instanceof AccountProblem ? error.message : OFFLINE)
    }
    setBusy(false)
  }

  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    void attempt(async () => {
      if (!codeFor) return setCodeFor(await sendCode(email))
      await enterCode(email, code.trim(), codeFor)
      router.push('/khata')
    })
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      {codeFor ? (
        <>
          <label htmlFor={id}>Code sent to {email}</label>
          <div className={styles.row}>
            <input
              key="code"
              id={id}
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              autoFocus
              value={code}
              onChange={(event) => setCode(event.target.value)}
            />
            <button type="submit" className="button red" disabled={busy}>
              Open my khata
            </button>
          </div>
          <button
            type="button"
            className={styles.link}
            onClick={() => {
              setCodeFor(undefined)
              setCode('')
              setProblem(undefined)
            }}
          >
            Send a new code
          </button>
        </>
      ) : (
        <>
          <button type="button" className="button plain" disabled={busy} onClick={() => attempt(continueWithGoogle)}>
            Continue with Google
          </button>
          {emailCodes() && (
            <>
              <label htmlFor={id}>Or use your email</label>
              <div className={styles.row}>
                <input
                  key="email"
                  id={id}
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
                <button type="submit" className="button red" disabled={busy}>
                  Send code
                </button>
              </div>
            </>
          )}
        </>
      )}
      {problem && (
        <p role="alert" className={styles.problem}>
          {problem}
        </p>
      )}
      <p className={styles.promise}>We save your progress, never your voice.</p>
    </form>
  )
}
