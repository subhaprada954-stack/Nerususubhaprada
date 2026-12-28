import { useEffect, useRef, useState } from 'react'
import {
  Camera,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Send,
  Volume2,
  VolumeX,
  AlertCircle,
} from 'lucide-react'
import { api } from '../api'
import type { CallRecord, Diagnosis, LangCode, MessageItem } from '../types'
import {
  isSttSupported,
  isTtsSupported,
  speakText,
  startListening,
  stopSpeaking,
} from '../utils/speech'
import { DiagnosisCard } from './DiagnosisCard'

interface Props {
  onOpenPhoto: (callId: string) => void
  onCallUpdated?: () => void
  activeCallId?: string | null
  setActiveCallId?: (id: string | null) => void
}

const STAGE_STEPS = [
  'ask_language',
  'crop_stage',
  'affected_part',
  'symptoms',
  'onset',
  'field_spread',
  'weather',
  'recent_sprays',
  'photo_offer',
  'diagnosed',
]

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function CallSimulator({ onOpenPhoto, onCallUpdated, setActiveCallId }: Props) {
  const [call, setCall] = useState<CallRecord | null>(null)
  const [messages, setMessages] = useState<MessageItem[]>([])
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null)
  const [inCall, setInCall] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [speakerOn, setSpeakerOn] = useState(true)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [interimText, setInterimText] = useState('')
  const [draftText, setDraftText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const stopListenRef = useRef<(() => void) | null>(null)
  const bottomRef = useRef<HTMLDivElement | null>(null)

  const sttReady = isSttSupported()
  const ttsReady = isTtsSupported()
  const activeLang: LangCode = (call?.language as LangCode) || 'en'

  useEffect(() => {
    if (!inCall) return
    const timer = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => window.clearInterval(timer)
  }, [inCall])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, diagnosis])

  useEffect(() => {
    return () => {
      stopSpeaking()
      stopListenRef.current?.()
    }
  }, [])

  const speakIfEnabled = (text: string, lang: LangCode) => {
    if (!speakerOn || !ttsReady) return
    speakText(text, lang, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    })
  }

  const startCall = async (presetLanguage?: LangCode) => {
    setError(null)
    setLoading(true)
    setDiagnosis(null)
    setElapsed(0)
    try {
      const res = await api.startCall('voice_sim', presetLanguage)
      setCall(res.call)
      setMessages(res.messages)
      setInCall(true)
      setActiveCallId?.(res.call.id)
      onCallUpdated?.()
      speakIfEnabled(res.reply, (res.call.language as LangCode) || presetLanguage || 'en')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start call.')
    } finally {
      setLoading(false)
    }
  }

  const hangUp = async () => {
    stopSpeaking()
    stopListenRef.current?.()
    setIsListening(false)
    setIsSpeaking(false)
    if (call) {
      try {
        const res = await api.endCall(call.id)
        setCall(res.call)
      } catch {
        // ignore hangup failure on already ended calls
      }
    }
    setInCall(false)
    onCallUpdated?.()
  }

  const submitTurn = async (text: string) => {
    const clean = text.trim()
    if (!clean || !call) return
    setError(null)
    setDraftText('')
    setInterimText('')
    setLoading(true)
    stopSpeaking()
    try {
      const res = await api.sendVoiceTurn(call.id, clean)
      setCall(res.call)
      setMessages(res.messages)
      if (res.diagnosis) setDiagnosis(res.diagnosis)
      onCallUpdated?.()
      speakIfEnabled(res.reply, (res.language as LangCode) || (res.call.language as LangCode) || 'en')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send response.')
    } finally {
      setLoading(false)
    }
  }

  const toggleMic = () => {
    if (!inCall || !call) return
    if (isListening) {
      stopListenRef.current?.()
      setIsListening(false)
      return
    }
    stopSpeaking()
    setError(null)
    setIsListening(true)
    setInterimText('')
    stopListenRef.current = startListening(
      activeLang,
      (finalText) => {
        setIsListening(false)
        void submitTurn(finalText)
      },
      (interim) => setInterimText(interim),
      (msg) => setError(msg),
      () => setIsListening(false),
    )
  }

  const progressIndex = call ? Math.max(0, STAGE_STEPS.indexOf(call.stage)) : 0
  const progressPct = Math.round(((progressIndex + 1) / STAGE_STEPS.length) * 100)

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Phone Dialer */}
      <div className="lg:col-span-5">
        <div className="rounded-3xl bg-gradient-to-b from-field-900 to-field-800 p-6 text-white shadow-xl">
          <div className="flex items-center justify-between text-xs text-field-100/80 mb-6">
            <span>Cotton Sahayak Helpline</span>
            <span className="font-mono">{inCall ? `LIVE • ${formatDuration(elapsed)}` : 'READY'}</span>
          </div>

          <div className="flex flex-col items-center text-center py-4">
            <div className="relative flex h-28 w-28 items-center justify-center mb-4">
              {(inCall || isSpeaking || isListening) && (
                <span className="pulse-ring absolute inset-0 rounded-full bg-emerald-400/35" />
              )}
              <div
                className={`relative flex h-24 w-24 items-center justify-center rounded-full border-4 transition-colors ${
                  isListening
                    ? 'border-amber-300 bg-amber-500/20'
                    : isSpeaking
                      ? 'border-emerald-300 bg-emerald-500/20'
                      : 'border-white/25 bg-white/10'
                }`}
              >
                <Phone className="h-10 w-10 text-white" />
              </div>
            </div>

            <h2 className="text-xl font-bold">1800-COTTON-DEMO</h2>
            <p className="text-sm text-field-100/90 mt-1">
              {!inCall
                ? 'Browser call simulator (no phone number needed)'
                : isListening
                  ? `Listening in ${activeLang.toUpperCase()}... speak now`
                  : isSpeaking
                    ? 'Assistant speaking...'
                    : `Connected • Stage: ${call?.stage.replace(/_/g, ' ')}`}
            </p>
            {inCall && call && (
              <div className="w-full mt-4">
                <div className="flex justify-between text-[11px] text-field-100/80 mb-1">
                  <span>Call progress</span>
                  <span>{progressPct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Primary Call Actions */}
          <div className="mt-6 flex items-center justify-center gap-4">
            {!inCall ? (
              <button
                onClick={() => void startCall()}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg hover:bg-emerald-400 disabled:opacity-60 transition"
              >
                <Phone className="h-5 w-5" />
                {loading ? 'Connecting...' : 'Start Voice Call'}
              </button>
            ) : (
              <>
                <button
                  onClick={toggleMic}
                  disabled={loading}
                  title="Speak into microphone"
                  className={`flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition ${
                    isListening
                      ? 'bg-amber-500 text-slate-950 scale-105'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  {isListening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
                </button>
                <button
                  onClick={() => {
                    if (speakerOn) stopSpeaking()
                    setSpeakerOn((v) => !v)
                  }}
                  title="Toggle speaker output"
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition"
                >
                  {speakerOn ? <Volume2 className="h-6 w-6" /> : <VolumeX className="h-6 w-6" />}
                </button>
                <button
                  onClick={() => void hangUp()}
                  title="End call"
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-600 text-white shadow-lg hover:bg-rose-500 transition"
                >
                  <PhoneOff className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          {/* Language Keypad Shortcuts */}
          <div className="mt-6 pt-5 border-t border-white/15">
            <p className="text-[11px] uppercase tracking-wider text-field-100/75 text-center mb-2.5">
              {inCall && call?.stage === 'ask_language'
                ? 'Choose Language (Keypad)'
                : 'Quick Start by Language'}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { code: 'te' as LangCode, label: 'తెలుగు', sub: 'Press 1' },
                  { code: 'hi' as LangCode, label: 'हिन्दी', sub: 'Press 2' },
                  { code: 'en' as LangCode, label: 'English', sub: 'Press 3' },
                ]
              ).map((item) => (
                <button
                  key={item.code}
                  disabled={loading}
                  onClick={() => {
                    if (inCall && call?.stage === 'ask_language') {
                      void submitTurn(item.code === 'te' ? '1' : item.code === 'hi' ? '2' : '3')
                    } else if (!inCall) {
                      void startCall(item.code)
                    }
                  }}
                  className="rounded-xl bg-white/10 px-2 py-2.5 text-center hover:bg-white/20 disabled:opacity-50 transition"
                >
                  <div className="text-sm font-semibold">{item.label}</div>
                  <div className="text-[10px] text-field-100/70">{item.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Photo Link Card */}
          {call && (
            <div className="mt-5 rounded-2xl bg-white/10 p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-amber-300">Optional SMS Photo Link</p>
                <p className="text-[11px] text-field-100/80 truncate">/photo/{call.id}</p>
              </div>
              <button
                onClick={() => onOpenPhoto(call.id)}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 transition"
              >
                <Camera className="h-3.5 w-3.5" />
                Upload Photo
              </button>
            </div>
          )}

          {!sttReady && (
            <p className="mt-4 text-[11px] text-amber-200/90 text-center">
              Tip: Chrome/Edge provides live microphone STT. You can also type replies on the right.
            </p>
          )}
        </div>
      </div>

      {/* Right: Live Transcript & Diagnosis */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        <div className="rounded-2xl border border-field-200 bg-white shadow-sm flex flex-col h-[460px]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Live Call Transcript</h3>
              <p className="text-xs text-slate-500">
                {call ? `Call ID: ${call.id} • Language: ${call.language || 'selecting...'}` : 'Start a call to begin'}
              </p>
            </div>
            {call?.status === 'completed' && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                Ended
              </span>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-cotton-50/60">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 px-6">
                <Phone className="h-10 w-10 mb-3 opacity-40" />
                <p className="text-sm font-medium text-slate-600">No active call yet</p>
                <p className="text-xs mt-1">
                  Click <strong>Start Voice Call</strong> or pick Telugu / Hindi / English to begin a demo call.
                </p>
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line shadow-sm ${
                    m.role === 'user'
                      ? 'bg-field-700 text-white rounded-br-sm'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {interimText && (
              <div className="flex justify-end">
                <div className="max-w-[80%] rounded-2xl bg-amber-100 px-4 py-2 text-xs text-amber-900 italic">
                  {interimText}...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {error && (
            <div className="mx-4 mt-2 flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 border border-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Fallback Spoken Text Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void submitTurn(draftText)
            }}
            className="p-3 border-t border-slate-100 flex items-center gap-2"
          >
            <input
              type="text"
              disabled={!inCall || loading}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder={
                inCall
                  ? 'Speak with the mic button or type what the farmer says...'
                  : 'Start a call first...'
              }
              className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-field-600 focus:outline-none disabled:bg-slate-50"
            />
            <button
              type="submit"
              disabled={!inCall || loading || !draftText.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-field-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-field-800 disabled:opacity-40 transition"
            >
              <Send className="h-4 w-4" />
              Send
            </button>
          </form>
        </div>

        {diagnosis && <DiagnosisCard diagnosis={diagnosis} />}
      </div>
    </div>
  )
}
