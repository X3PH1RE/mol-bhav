const WINDOW = 1024
const LOUD = 0.012
/** A single loud window is a tap on the phone, not a word. */
const ENOUGH = 3
/** Bytes. Smaller than this there is only the file's own header in it. */
const EMPTY = 1000

/** Whether a recording has nobody speaking in it. */
export function isSilent(samples: Float32Array) {
  let loud = 0
  for (let start = 0; start < samples.length; start += WINDOW) {
    const part = samples.subarray(start, start + WINDOW)
    const power = part.reduce((sum, sample) => sum + sample * sample, 0) / part.length
    if (Math.sqrt(power) > LOUD && ++loud >= ENOUGH) return false
  }
  return true
}

/** Checked on the phone itself, so the practice never leaves it. A full clip that cannot be read counts as heard. */
export async function wasHeard(clip: Blob) {
  if (clip.size < EMPTY) return false
  try {
    const context = new OfflineAudioContext(1, 1, 44_100)
    const sound = await context.decodeAudioData(await clip.arrayBuffer())
    return !isSilent(sound.getChannelData(0))
  } catch {
    return true
  }
}
