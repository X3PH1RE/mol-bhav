/** One audio element for everything, because phones only trust an element that first played during a tap. */
let audio: HTMLAudioElement | undefined
let unlocked = false
let finish = () => {}

const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA='
const LONGEST_MS = 12_000

/** Call this inside a tap. */
export function unlockAudio() {
  if (unlocked) return
  unlocked = true
  // Already making a sound, so there is nothing to unlock and nothing should cut it short.
  if (audio && !audio.paused && !audio.ended) return
  audio ??= new Audio()
  audio.src = SILENCE
  audio.play().catch(() => (unlocked = false))
}

export function stopAudio() {
  audio?.pause()
  finish()
}

/** Resolves when the clip ends, is stopped, or cannot be played. The game never waits on sound that will not come. */
export function play(src: string): Promise<void> {
  stopAudio()
  const element = (audio ??= new Audio())
  return new Promise((resolve) => {
    const timer = setTimeout(() => finish(), LONGEST_MS)
    finish = () => {
      clearTimeout(timer)
      element.onended = element.onerror = null
      finish = () => {}
      resolve()
    }
    const mine = finish
    element.onended = element.onerror = mine
    element.src = src
    element.play().catch(mine)
  })
}
