'use client'

import { useEffect } from 'react'
import { unlockAudio } from '@/voice/player'

/** iPhones stay silent until a tap plays something. Any tap will do, so the first seller can be heard. */
export function SoundOn() {
  useEffect(() => {
    document.addEventListener('click', unlockAudio, true)
    return () => document.removeEventListener('click', unlockAudio, true)
  }, [])
  return null
}
