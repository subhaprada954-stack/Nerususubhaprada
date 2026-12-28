import type { LangCode } from '../types'

export const LOCALE_MAP: Record<LangCode, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  te: 'te-IN',
}

interface SpeechRecognitionAlternativeLike {
  transcript: string
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike
  isFinal: boolean
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>
}
interface SpeechRecognitionLike {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  continuous: boolean
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null
  onerror: ((ev: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
  return win.SpeechRecognition || win.webkitSpeechRecognition || null
}

export function isSttSupported(): boolean {
  return getRecognitionCtor() !== null
}

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

let sequenceToken = 0

export function stopSpeaking(): void {
  sequenceToken += 1
  if (isTtsSupported()) {
    try {
      window.speechSynthesis.cancel()
    } catch {
      // ignore synthesis cancel issues on older browsers
    }
  }
}

export function playChime(type: 'tap' | 'ready' | 'ring' = 'tap'): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    if (type === 'ready') {
      osc.frequency.setValueAtTime(523.25, ctx.currentTime)
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08)
      gain.gain.setValueAtTime(0.08, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28)
      osc.start()
      osc.stop(ctx.currentTime + 0.3)
    } else if (type === 'ring') {
      osc.frequency.setValueAtTime(440, ctx.currentTime)
      gain.gain.setValueAtTime(0.06, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35)
      osc.start()
      osc.stop(ctx.currentTime + 0.38)
    } else {
      osc.frequency.setValueAtTime(587.33, ctx.currentTime)
      gain.gain.setValueAtTime(0.05, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12)
      osc.start()
      osc.stop(ctx.currentTime + 0.14)
    }
  } catch {
    // Web Audio unavailable — silent fallback
  }
}

function pickVoice(lang: LangCode): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices()
  const targetLocale = LOCALE_MAP[lang] || 'en-IN'
  return (
    voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase()) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(lang))
  )
}

export function speakText(
  text: string,
  lang: LangCode,
  callbacks?: {
    onStart?: () => void
    onEnd?: () => void
    onBlocked?: () => void
    rate?: number
  },
): void {
  if (!isTtsSupported() || !text.trim()) {
    callbacks?.onEnd?.()
    return
  }
  stopSpeaking()
  const token = sequenceToken
  const clean = text.replace(/https?:\/\/\S+/g, 'the photo link')
  const utterance = new SpeechSynthesisUtterance(clean)
  utterance.lang = LOCALE_MAP[lang] || 'en-IN'
  utterance.rate = callbacks?.rate ?? 0.9
  const voice = pickVoice(lang)
  if (voice) utterance.voice = voice

  let started = false
  const blockTimer = window.setTimeout(() => {
    if (!started && token === sequenceToken) {
      callbacks?.onBlocked?.()
    }
  }, 650)

  utterance.onstart = () => {
    started = true
    window.clearTimeout(blockTimer)
    if (token === sequenceToken) callbacks?.onStart?.()
  }
  utterance.onend = () => {
    window.clearTimeout(blockTimer)
    if (token === sequenceToken) callbacks?.onEnd?.()
  }
  utterance.onerror = (ev) => {
    window.clearTimeout(blockTimer)
    if (token === sequenceToken) {
      if (ev.error === 'not-allowed') callbacks?.onBlocked?.()
      else callbacks?.onEnd?.()
    }
  }

  try {
    window.speechSynthesis.speak(utterance)
  } catch {
    window.clearTimeout(blockTimer)
    callbacks?.onBlocked?.()
  }
}

export function speakSequence(
  items: Array<{ text: string; lang: LangCode }>,
  callbacks?: {
    onStart?: () => void
    onEnd?: () => void
    onBlocked?: () => void
  },
): void {
  if (!isTtsSupported() || items.length === 0) {
    callbacks?.onEnd?.()
    return
  }
  stopSpeaking()
  const token = sequenceToken
  let startedAny = false

  const blockTimer = window.setTimeout(() => {
    if (!startedAny && token === sequenceToken) {
      callbacks?.onBlocked?.()
    }
  }, 700)

  const speakAt = (idx: number) => {
    if (token !== sequenceToken) return
    if (idx >= items.length) {
      window.clearTimeout(blockTimer)
      callbacks?.onEnd?.()
      return
    }
    const { text, lang } = items[idx]
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = LOCALE_MAP[lang] || 'en-IN'
    utterance.rate = 0.92
    const voice = pickVoice(lang)
    if (voice) utterance.voice = voice

    utterance.onstart = () => {
      if (!startedAny) {
        startedAny = true
        window.clearTimeout(blockTimer)
        callbacks?.onStart?.()
      }
    }
    utterance.onend = () => {
      if (token === sequenceToken) {
        window.setTimeout(() => speakAt(idx + 1), 160)
      }
    }
    utterance.onerror = (ev) => {
      window.clearTimeout(blockTimer)
      if (ev.error === 'not-allowed') {
        callbacks?.onBlocked?.()
      } else if (token === sequenceToken) {
        speakAt(idx + 1)
      }
    }
    try {
      window.speechSynthesis.speak(utterance)
    } catch {
      window.clearTimeout(blockTimer)
      callbacks?.onBlocked?.()
    }
  }

  speakAt(0)
}

export function unlockAudio(): void {
  playChime('ready')
  if (isTtsSupported()) {
    try {
      window.speechSynthesis.resume()
      const blank = new SpeechSynthesisUtterance(' ')
      blank.volume = 0
      window.speechSynthesis.speak(blank)
    } catch {
      // ignore
    }
  }
}

export function startListening(
  lang: LangCode,
  onTranscript: (text: string) => void,
  onInterim: (text: string) => void,
  onError: (message: string) => void,
  onEnd: () => void,
): (() => void) | null {
  const Ctor = getRecognitionCtor()
  if (!Ctor) {
    onError('Speech recognition is not supported in this browser.')
    onEnd()
    return null
  }
  stopSpeaking()
  const recognition = new Ctor()
  recognition.lang = LOCALE_MAP[lang] || 'en-IN'
  recognition.interimResults = true
  recognition.maxAlternatives = 1
  recognition.continuous = false

  let finalTranscript = ''
  recognition.onresult = (ev) => {
    let interim = ''
    for (let i = 0; i < ev.results.length; i += 1) {
      const res = ev.results[i]
      if (res.isFinal) {
        finalTranscript += res[0].transcript + ' '
      } else {
        interim += res[0].transcript
      }
    }
    onInterim((finalTranscript + interim).trim())
  }
  recognition.onerror = (ev) => {
    onError(ev.error === 'not-allowed' ? 'Microphone blocked' : ev.error)
  }
  recognition.onend = () => {
    if (finalTranscript.trim()) {
      onTranscript(finalTranscript.trim())
    }
    onEnd()
  }

  recognition.start()
  return () => {
    try {
      recognition.stop()
    } catch {
      // ignore
    }
  }
}
