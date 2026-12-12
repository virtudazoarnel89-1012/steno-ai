// Dictation engine using the browser's Speech Synthesis API.
// Text is read in short phrases scheduled on a clock so the overall pace matches the target words per minute.

export const speechSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices()
  return voices.find((v) => v.lang === 'en-PH') ?? voices.find((v) => v.lang === 'en-US' && /female|samantha|google/i.test(v.name)) ?? voices.find((v) => v.lang.startsWith('en'))
}

export function phrases(text: string, size = 4): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const out: string[] = []
  let cur: string[] = []
  for (const w of words) {
    cur.push(w)
    if (cur.length >= size || /[.,;:?!]$/.test(w)) {
      out.push(cur.join(' '))
      cur = []
    }
  }
  if (cur.length) out.push(cur.join(' '))
  return out
}

export interface DictationHandle {
  stop(): void
  done: Promise<void>
}

/**
 * Dictate text at a target wpm. onProgress reports (wordsSpoken, totalWords).
 * If speech synthesis is unavailable, it still runs the clock so a partner can read the highlighted phrase aloud.
 */
export function dictate(text: string, wpm: number, onProgress?: (spoken: number, total: number, phrase: string) => void): DictationHandle {
  const parts = phrases(text)
  const total = text.split(/\s+/).filter(Boolean).length
  const msPerWord = 60000 / Math.max(10, wpm)
  let stopped = false
  let timer: ReturnType<typeof setTimeout> | undefined
  const synth = speechSupported() ? window.speechSynthesis : null
  synth?.cancel()
  const voice = synth ? pickVoice() : undefined
  // Typical TTS at rate 1.0 speaks roughly 160–180 wpm; slow it down for low targets, speed up for high ones.
  const rate = Math.min(2, Math.max(0.55, (wpm / 165) * 1.15))

  const done = new Promise<void>((resolve) => {
    let i = 0
    let spoken = 0
    const start = performance.now()
    const next = () => {
      if (stopped || i >= parts.length) {
        resolve()
        return
      }
      const p = parts[i++]
      onProgress?.(spoken, total, p)
      if (synth) {
        const u = new SpeechSynthesisUtterance(p)
        u.rate = rate
        u.lang = voice?.lang ?? 'en-US'
        if (voice) u.voice = voice
        synth.speak(u)
      }
      spoken += p.split(/\s+/).length
      const due = start + spoken * msPerWord
      timer = setTimeout(() => {
        if (i >= parts.length) onProgress?.(spoken, total, '')
        next()
      }, Math.max(0, due - performance.now()))
    }
    next()
  })
  return {
    stop() {
      stopped = true
      if (timer) clearTimeout(timer)
      synth?.cancel()
    },
    done,
  }
}

export function speak(text: string) {
  if (!speechSupported()) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  const v = pickVoice()
  if (v) u.voice = v
  window.speechSynthesis.speak(u)
}
