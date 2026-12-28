import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Camera } from 'lucide-react'
import { api } from '../../api'
import { COPY } from './copy'
import { FarmerTopBar } from './FarmerTopBar'
import { VoiceOrb } from './VoiceOrb'
import { playChime, speakText, stopSpeaking } from '../../utils/speech'
import type { Diagnosis, LangCode } from '../../types'

interface PhotoCaptureScreenProps {
  lang: LangCode
  existingCallId?: string | null
  onBack: () => void
  onResult: (diagnosis: Diagnosis, callId: string) => void
  onAudioBlocked: () => void
}

export function PhotoCaptureScreen({
  lang,
  existingCallId,
  onBack,
  onResult,
  onAudioBlocked,
}: PhotoCaptureScreenProps) {
  const t = COPY[lang]
  const inputRef = useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const speakGuide = () => {
    speakText(t.photoInstruction, lang, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onBlocked: () => {
        setSpeaking(false)
        onAudioBlocked()
      },
    })
  }

  useEffect(() => {
    speakGuide()
    return () => {
      stopSpeaking()
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang])

  const handleFile = async (ev: ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0]
    if (!file) return
    playChime('tap')
    setErrorMsg(null)
    setPreviewUrl(URL.createObjectURL(file))
    setAnalyzing(true)
    speakText(t.analyzingPhoto, lang)

    try {
      let targetCallId = existingCallId || null
      if (!targetCallId) {
        const started = await api.startCall('voice_sim', lang)
        targetCallId = started.call.id
      }
      const res = await api.uploadPhoto(targetCallId, file)
      setAnalyzing(false)
      onResult(res.diagnosis, targetCallId)
    } catch (err) {
      setAnalyzing(false)
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed')
      speakGuide()
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EC]">
      <FarmerTopBar
        lang={lang}
        onRepeat={speakGuide}
        onBack={() => {
          stopSpeaking()
          onBack()
        }}
        isSpeaking={speaking}
      />

      <main className="flex-1 mx-auto w-full max-w-xl flex flex-col items-center justify-center gap-6 px-4 py-6">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFile}
          className="hidden"
        />

        <div className="w-full aspect-square max-w-[340px] rounded-[2rem] border-[6px] border-[#0E1A12] bg-white shadow-xl overflow-hidden flex items-center justify-center relative">
          {previewUrl ? (
            <img src={previewUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <>
              <img
                src="/images/parts/leaf.jpg"
                alt=""
                className="w-full h-full object-cover opacity-55"
              />
              <div className="absolute inset-0 border-[6px] border-dashed border-[#B45309] m-5 rounded-3xl pointer-events-none flex items-center justify-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#0E1A12]/75 border-4 border-white text-white shadow-xl">
                  <Camera className="h-12 w-12 stroke-[2.6]" />
                </div>
              </div>
            </>
          )}
        </div>

        {analyzing ? (
          <VoiceOrb state="thinking" lang={lang} size="md" />
        ) : (
          <button
            type="button"
            onClick={() => {
              playChime('tap')
              inputRef.current?.click()
            }}
            className="w-full min-h-[120px] rounded-[2rem] bg-[#B45309] border-[6px] border-[#78350F] text-white shadow-2xl flex items-center justify-center gap-5 px-6 active:scale-[0.98] transition"
          >
            <Camera className="h-14 w-14 stroke-[2.8]" />
            <span className="text-4xl font-black">{t.takePhoto}</span>
          </button>
        )}

        {errorMsg && (
          <div className="w-full rounded-2xl bg-[#FEE2E2] border-4 border-[#B91C1C] px-4 py-3 text-center text-lg font-bold text-[#7F1D1D]">
            {errorMsg}
          </div>
        )}
      </main>
    </div>
  )
}
