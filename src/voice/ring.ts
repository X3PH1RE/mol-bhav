/** A soft two-note ring, repeated until the function it returns is called. Silent where the browser wants a tap first. */
export function startRinging() {
  if (typeof AudioContext === 'undefined') return () => {}
  const context = new AudioContext()
  const note = (pitch: number, at: number) => {
    const tone = context.createOscillator()
    const volume = context.createGain()
    tone.frequency.value = pitch
    volume.gain.setValueAtTime(0, at)
    volume.gain.linearRampToValueAtTime(0.09, at + 0.02)
    volume.gain.exponentialRampToValueAtTime(0.001, at + 0.45)
    tone.connect(volume).connect(context.destination)
    tone.start(at)
    tone.stop(at + 0.5)
  }
  const ring = () => {
    if (context.state !== 'running') return
    for (const [i, pitch] of [659, 880, 659, 880].entries()) note(pitch, context.currentTime + i * 0.18)
  }
  const first = setTimeout(ring, 250)
  const again = setInterval(ring, 2200)
  return () => {
    clearTimeout(first)
    clearInterval(again)
    void context.close()
  }
}
