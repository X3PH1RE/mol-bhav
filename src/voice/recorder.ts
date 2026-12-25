/** Best first. Safari records MP4, everything else WebM. Saaras accepts both. */
const FORMATS = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm']

export type Recording = { stop: () => Promise<{ clip: Blob; clipMs: number }>; cancel: () => void }

/** Rejects if there is no microphone or the player says no. */
export async function startRecording(): Promise<Recording> {
  if (!navigator.mediaDevices || typeof MediaRecorder === 'undefined') throw new Error('Recording is not supported')
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
  })
  // Turning the microphone off between turns clears the browser's recording sign, and keeps iPhones loud.
  const release = () => stream.getTracks().forEach((track) => track.stop())

  try {
    const mimeType = FORMATS.find((format) => MediaRecorder.isTypeSupported(format))
    const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 64_000 })
    const parts: Blob[] = []
    recorder.ondataavailable = ({ data }) => parts.push(data)
    const startedAt = performance.now()
    recorder.start()

    return {
      stop: () =>
        new Promise((resolve) => {
          const clipMs = performance.now() - startedAt
          const done = () => {
            release()
            resolve({ clip: new Blob(parts, { type: recorder.mimeType.split(';')[0] }), clipMs })
          }
          if (recorder.state === 'inactive') return done()
          recorder.onstop = done
          recorder.stop()
        }),
      cancel: release,
    }
  } catch (error) {
    release()
    throw error
  }
}
