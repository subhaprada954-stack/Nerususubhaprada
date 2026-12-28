import { useEffect, useState } from 'react'
import { Camera, HelpCircle, PhoneCall } from 'lucide-react'
import { COPY, KISAN_NUMBER } from './copy'
import { FarmerTopBar } from './FarmerTopBar'
import { playChime, speakText, stopSpeaking } from '../../utils/speech'
import type { LangCode } from '../../types'

interface UnsureScreenProps {
  lang: LangCode
  onBackHome: () => void
  onAnotherPhoto: () => void
  onAudioBlocked: () => void
}

export function UnsureScreen({
  lang,
  onBackHome,
  onAnotherPhoto,
  onAudioBlocked,
}: UnsureScreenProps) {
  const t = COPY[lang]
  const [speaking, setSpeaking] = useState(false)

  const speakGuide = () => {
    speakText(t.unsureInstruction, lang, {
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
    return () => stopSpeaking()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang])

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EC]">
      <FarmerTopBar
        lang={lang}
        onRepeat={speakGuide}
        onBack={() => {
          stopSpeaking()
          onBackHome()
        }}
        isSpeaking={speaking}
      />

      <main className="flex-1 mx-auto w-full max-w-xl flex flex-col items-center justify-center gap-7 px-4 py-8">
        <div className="flex h-40 w-40 items-center justify-center rounded-full bg-[#FEF3C7] border-[6px] border-[#B45309] text-[#92400E] shadow-xl">
          <HelpCircle className="h-24 w-24 stroke-[2.6]" />
        </div>

        <h1 className="text-4xl font-black text-[#0E1A12] text-center">
          {t.unsureTitle}
        </h1>

        <p className="text-2xl font-bold text-[#0E1A12]/80 text-center leading-snug">
          {t.unsureInstruction}
        </p>

        <button
          type="button"
          onClick={() => {
            playChime('tap')
            onAnotherPhoto()
          }}
          className="w-full min-h-[120px] rounded-[2rem] bg-[#B45309] border-[6px] border-[#78350F] text-white shadow-2xl flex items-center justify-center gap-5 px-6 active:scale-[0.98] transition"
        >
          <Camera className="h-14 w-14 stroke-[2.8]" />
          <span className="text-3xl sm:text-4xl font-black">{t.anotherPhoto}</span>
        </button>

        <a
          href={`tel:${KISAN_NUMBER.replace(/-/g, '')}`}
          className="w-full min-h-[120px] rounded-[2rem] bg-[#15803D] border-[6px] border-[#052E16] text-white shadow-2xl flex flex-col items-center justify-center gap-1 px-6 active:scale-[0.98] transition"
        >
          <div className="flex items-center gap-3 text-3xl sm:text-4xl font-black">
            <PhoneCall className="h-11 w-11 stroke-[2.8]" />
            <span>{t.callExpert}</span>
          </div>
          <div className="text-2xl font-extrabold tracking-wider tabular-nums">
            {KISAN_NUMBER}
          </div>
        </a>
      </main>
    </div>
  )
}
