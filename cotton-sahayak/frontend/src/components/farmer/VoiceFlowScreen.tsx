import { useEffect, useRef, useState } from 'react'
import { api } from '../../api'
import { FarmerTopBar } from './FarmerTopBar'
import { Pictogram } from './Pictogram'
import { VoiceOrb, type VoiceState } from './VoiceOrb'
import { playChime, speakText, startListening, stopSpeaking } from '../../utils/speech'
import type { Diagnosis, LangCode, QuestionOption, QuestionUI } from '../../types'

interface VoiceFlowScreenProps {
  lang: LangCode
  onBack: () => void
  onPhotoRequested: (callId: string) => void
  onDiagnosisReady: (diagnosis: Diagnosis, callId: string) => void
  onAudioBlocked: () => void
}

export function VoiceFlowScreen({
  lang,
  onBack,
  onPhotoRequested,
  onDiagnosisReady,
  onAudioBlocked,
}: VoiceFlowScreenProps) {
  const [callId, setCallId] = useState<string | null>(null)
  const [prompt, setPrompt] = useState('')
  const [questionUI, setQuestionUI] = useState<QuestionUI | null>(null)
  const [voiceState, setVoiceState] = useState<VoiceState>('thinking')
  const [heardText, setHeardText] = useState('')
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
    let active = true
    ;(async () => {
      setVoiceState('thinking')
      try {
        const res = await api.startCall('voice_sim', lang)
        if (!active) return
        setCallId(res.call.id)
        setPrompt(res.reply)
        setQuestionUI(res.question_ui || null)
        speakPrompt(res.reply)
      } catch {
        if (active) setVoiceState('idle')
      }
    })()
    return () => {
      active = false
      stopListenRef.current?.()
      stopSpeaking()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang])

  const submitAnswer = async (value: string, source: 'voice' | 'text' = 'text') => {
    if (!callId || voiceState === 'thinking') return
    stopListenRef.current?.()
    stopSpeaking()
    setHeardText('')
    setVoiceState('thinking')

    try {
      const res =
        source === 'voice'
          ? await api.sendVoiceTurn(callId, value)
          : await api.sendMessage(callId, value, 'text')

      if (res.diagnosis && res.stage === 'diagnosed') {
        await api.endCall(callId).catch(() => undefined)
        onDiagnosisReady(res.diagnosis, callId)
        return
      }
      setPrompt(res.reply)
      setQuestionUI(res.question_ui || null)
      speakPrompt(res.reply)
    } catch {
      setVoiceState('idle')
    }
  }

  const handleMicTap = () => {
    if (voiceState === 'listening') {
      stopListenRef.current?.()
      setVoiceState('idle')
      return
    }
    playChime('tap')
    setHeardText('')
    setVoiceState('listening')
    stopListenRef.current = startListening(
      lang,
      (finalText) => {
        void submitAnswer(finalText, 'voice')
      },
      (interim) => setHeardText(interim),
      () => {
        setVoiceState('idle')
      },
      () => {
        setVoiceState((curr) => (curr === 'listening' ? 'idle' : curr))
      },
    )
  }

  const handleOptionTap = (opt: QuestionOption) => {
    playChime('tap')
    if (questionUI?.type === 'photo_or_skip' && opt.value === 'photo' && callId) {
      speakText(opt.label, lang)
      onPhotoRequested(callId)
      return
    }
    speakText(opt.label, lang)
    void submitAnswer(opt.value, 'text')
  }

  const options = questionUI?.options || []
  const isYesNo = questionUI?.type === 'yes_no' || questionUI?.type === 'photo_or_skip'

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EC]">
      <FarmerTopBar
        lang={lang}
        onRepeat={() => speakPrompt(prompt)}
        onBack={() => {
          stopListenRef.current?.()
          stopSpeaking()
          onBack()
        }}
        isSpeaking={voiceState === 'speaking'}
      />

      <main className="flex-1 mx-auto w-full max-w-xl flex flex-col items-center gap-6 px-4 py-6">
        <VoiceOrb state={voiceState} lang={lang} onClick={handleMicTap} size="md" />

        {heardText && (
          <div className="w-full rounded-2xl bg-[#DBEAFE] border-2 border-[#1D4ED8] px-4 py-2 text-center text-xl font-bold text-[#1E3A8A]">
            “{heardText}”
          </div>
        )}

        {prompt && (
          <div className="w-full rounded-3xl bg-white border-4 border-[#0E1A12] px-5 py-4 text-center text-xl sm:text-2xl font-extrabold text-[#0E1A12] shadow-sm leading-snug break-words">
            {prompt}
          </div>
        )}

        {/* Picture / Icon tap cards so farmers never need to read or type */}
        {options.length > 0 && (
          <div
            className={`w-full grid gap-4 ${
              isYesNo ? 'grid-cols-2' : options.length === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-3'
            }`}
          >
            {options.map((opt) => {
              const yesStyle = opt.icon === 'yes'
              const noStyle = opt.icon === 'no'
              const camStyle = opt.icon === 'camera'
              const skipStyle = opt.icon === 'skip'

              let cardClasses = 'bg-white border-[#0E1A12] text-[#0E1A12]'
              if (yesStyle) cardClasses = 'bg-[#15803D] border-[#052E16] text-white'
              else if (noStyle) cardClasses = 'bg-[#B91C1C] border-[#450A0A] text-white'
              else if (camStyle) cardClasses = 'bg-[#B45309] border-[#451A03] text-white'
              else if (skipStyle) cardClasses = 'bg-[#0F766E] border-[#042F2E] text-white'

              return (
                <button
                  key={opt.value}
                  type="button"
                  disabled={voiceState === 'thinking'}
                  onClick={() => handleOptionTap(opt)}
                  className={`rounded-3xl border-[5px] p-3 shadow-lg flex flex-col items-center justify-center gap-2 min-h-[136px] active:scale-95 transition disabled:opacity-60 ${cardClasses}`}
                >
                  {opt.image ? (
                    <img
                      src={opt.image}
                      alt={opt.label}
                      className="w-24 h-24 rounded-2xl object-cover border-2 border-black/15"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center">
                      <Pictogram name={opt.icon || 'inspect'} className="w-16 h-16" />
                    </div>
                  )}
                  <span className="text-xl font-black leading-tight text-center">
                    {opt.label}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
