import { useEffect, useRef, useState } from 'react'
import { Camera, Check, Mic, PhoneOff, SkipForward, X } from 'lucide-react'
import { api } from '../../api'
import { COPY } from './copy'
import { FarmerTopBar } from './FarmerTopBar'
import { VoiceOrb, type VoiceState } from './VoiceOrb'
import { playChime, speakText, startListening, stopSpeaking } from '../../utils/speech'
import type { Diagnosis, LangCode } from '../../types'

interface CallSimulatorScreenProps {
  lang: LangCode
  onBack: () => void
  onPhotoRequested?: (callId: string) => void
  onDiagnosisReady: (diagnosis: Diagnosis, callId: string) => void
  onAudioBlocked: () => void
}

export function CallSimulatorScreen({
  lang,
  onBack,
  onPhotoRequested,
  onDiagnosisReady,
  onAudioBlocked,
}: CallSimulatorScreenProps) {
  const t = COPY[lang]
  const [callId, setCallId] = useState<string | null>(null)
  const [stage, setStage] = useState('ringing')
  const [seconds, setSeconds] = useState(0)
  const [prompt, setPrompt] = useState('')
  const [voiceState, setVoiceState] = useState<VoiceState>('speaking')
  const [heard, setHeard] = useState('')
  const stopListenRef = useRef<(() => void) | null>(null)

  const speakPrompt = (text: string) => {
    setVoiceState('speaking')
    speakText(text, lang, {
      onStart: () => setVoiceState('speaking'),
      onEnd: () => setVoiceState('idle'),
      onBlocked: () => {
        setVoiceState('idle')
        onAudioBlocked()
      },
    })
  }

  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    let active = true
    playChime('ring')
    const startTimer = window.setTimeout(async () => {
      try {
        const res = await api.startCall('twilio', lang)
        if (!active) return
        setCallId(res.call.id)
        setStage(res.stage)
        setPrompt(res.reply)
        speakPrompt(res.reply)
      } catch {
        if (active) setVoiceState('idle')
      }
    }, 600)

    return () => {
      active = false
      window.clearTimeout(startTimer)
      stopListenRef.current?.()
      stopSpeaking()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang])

  const sendTurn = async (text: string, source: 'voice' | 'text' = 'voice') => {
    if (!callId || voiceState === 'thinking') return
    stopListenRef.current?.()
    stopSpeaking()
    setHeard('')
    setVoiceState('thinking')
    try {
      const res =
        source === 'voice'
          ? await api.sendVoiceTurn(callId, text)
          : await api.sendMessage(callId, text, 'text')
      setStage(res.stage)
      if (res.diagnosis && res.stage === 'diagnosed') {
        await api.endCall(callId).catch(() => undefined)
        onDiagnosisReady(res.diagnosis, callId)
        return
      }
      setPrompt(res.reply)
      speakPrompt(res.reply)
    } catch {
      setVoiceState('idle')
    }
  }

  const handleMic = () => {
    if (voiceState === 'listening') {
      stopListenRef.current?.()
      setVoiceState('idle')
      return
    }
    playChime('tap')
    setVoiceState('listening')
    stopListenRef.current = startListening(
      lang,
      (finalText) => void sendTurn(finalText, 'voice'),
      (interim) => setHeard(interim),
      () => setVoiceState('idle'),
      () => setVoiceState((c) => (c === 'listening' ? 'idle' : c)),
    )
  }

  const handleEnd = async () => {
    stopListenRef.current?.()
    stopSpeaking()
    if (callId) {
      await api.endCall(callId).catch(() => undefined)
    }
    onBack()
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')

  return (
    <div className="min-h-screen flex flex-col bg-[#0F2418] text-white">
      <FarmerTopBar
        lang={lang}
        onRepeat={() => speakPrompt(prompt || t.callInstruction)}
        onBack={() => void handleEnd()}
        isSpeaking={voiceState === 'speaking'}
      />

      <main className="flex-1 mx-auto w-full max-w-xl flex flex-col items-center justify-between gap-6 px-4 py-6">
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-700/80 border-2 border-emerald-400 px-4 py-1 text-base font-extrabold">
            <span className="h-3 w-3 rounded-full bg-emerald-300 animate-pulse" />
            <span>{t.callLive} • {mm}:{ss}</span>
          </div>
          <div className="text-3xl font-black tracking-wide pt-1">
            {t.callTitle}
          </div>
          <div className="text-base font-semibold text-emerald-200">
            Demo • Twilio / Exotel Helpline Flow
          </div>
        </div>

        <VoiceOrb state={voiceState} lang={lang} onClick={handleMic} size="lg" />

        {heard && (
          <div className="w-full rounded-2xl bg-blue-900/90 border-2 border-blue-400 px-4 py-2 text-center text-xl font-bold">
            “{heard}”
          </div>
        )}

        {prompt && (
          <div className="w-full rounded-3xl bg-white/10 border-2 border-emerald-400/50 px-5 py-4 text-center text-xl font-bold leading-snug break-words">
            {prompt}
          </div>
        )}

        {/* Simple DTMF-style shortcut keys: Photo/Skip on photo_offer, Yes/No otherwise */}
        <div className="w-full grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => {
              if (stage === 'photo_offer' && callId && onPhotoRequested) {
                playChime('tap')
                stopListenRef.current?.()
                stopSpeaking()
                onPhotoRequested(callId)
                return
              }
              void sendTurn(stage === 'photo_offer' ? 'skip' : 'yes', 'text')
            }}
            className={`min-h-[82px] rounded-2xl border-4 flex items-center justify-center gap-3 text-2xl font-black active:scale-95 transition ${
              stage === 'photo_offer'
                ? 'bg-[#B45309] border-[#451A03]'
                : 'bg-[#15803D] border-[#052E16]'
            }`}
          >
            {stage === 'photo_offer' ? (
              <>
                <Camera className="h-9 w-9 stroke-[3]" />
                <span>1</span>
              </>
            ) : (
              <>
                <Check className="h-9 w-9 stroke-[3.5]" />
                <span>1</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => void sendTurn(stage === 'photo_offer' ? 'skip' : 'no', 'text')}
            className={`min-h-[82px] rounded-2xl border-4 flex items-center justify-center gap-3 text-2xl font-black active:scale-95 transition ${
              stage === 'photo_offer'
                ? 'bg-[#0F766E] border-[#042F2E]'
                : 'bg-[#B91C1C] border-[#450A0A]'
            }`}
          >
            {stage === 'photo_offer' ? (
              <>
                <SkipForward className="h-9 w-9 stroke-[3]" />
                <span>2</span>
              </>
            ) : (
              <>
                <X className="h-9 w-9 stroke-[3.5]" />
                <span>2</span>
              </>
            )}
          </button>
        </div>

        <div className="w-full grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={handleMic}
            className="min-h-[86px] rounded-3xl bg-[#1D4ED8] border-4 border-[#1E3A8A] flex items-center justify-center gap-3 text-2xl font-black active:scale-95 transition"
          >
            <Mic className="h-9 w-9 stroke-[2.8]" />
            <span>{t.homeSpeak}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleEnd()}
            className="min-h-[86px] rounded-3xl bg-[#DC2626] border-4 border-[#7F1D1D] flex items-center justify-center gap-3 text-2xl font-black active:scale-95 transition"
          >
            <PhoneOff className="h-9 w-9 stroke-[2.8]" />
            <span>{t.endCall}</span>
          </button>
        </div>
      </main>
    </div>
  )
}
