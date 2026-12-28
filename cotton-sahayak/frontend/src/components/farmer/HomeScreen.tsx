import { useEffect, useState } from 'react'
import { Camera, Mic, PhoneCall } from 'lucide-react'
import { COPY } from './copy'
import { FarmerTopBar } from './FarmerTopBar'
import { playChime, speakText } from '../../utils/speech'
import type { LangCode } from '../../types'

interface HomeScreenProps {
  lang: LangCode
  onCall: () => void
  onSpeak: () => void
  onPhoto: () => void
  onChangeLanguage: () => void
  onAudioBlocked: () => void
}

export function HomeScreen({
  lang,
  onCall,
  onSpeak,
  onPhoto,
  onChangeLanguage,
  onAudioBlocked,
}: HomeScreenProps) {
  const t = COPY[lang]
  const [speaking, setSpeaking] = useState(false)

  const speakHome = () => {
    speakText(t.homeInstruction, lang, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onBlocked: () => {
        setSpeaking(false)
        onAudioBlocked()
      },
    })
  }

  useEffect(() => {
    speakHome()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang])

  const tapAction = (label: string, next: () => void) => {
    playChime('tap')
    speakText(label, lang)
    next()
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EC]">
      <FarmerTopBar
        lang={lang}
        onRepeat={speakHome}
        onBack={onChangeLanguage}
        isSpeaking={speaking}
      />

      {/* STRICTLY 3 BIG HOME BUTTONS: Call, Speak, Photo */}
      <main className="flex-1 mx-auto w-full max-w-xl flex flex-col justify-center gap-6 px-4 py-6">
        <button
          type="button"
          onClick={() => tapAction(t.homeCall, onCall)}
          className="w-full min-h-[150px] rounded-[2rem] bg-[#0B5D2E] border-[6px] border-[#063B1C] text-white shadow-2xl flex items-center justify-center gap-6 px-6 active:scale-[0.98] transition"
        >
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-white/15">
            <PhoneCall className="h-14 w-14 stroke-[2.8]" />
          </div>
          <span className="text-5xl font-black tracking-tight">{t.homeCall}</span>
        </button>

        <button
          type="button"
          onClick={() => tapAction(t.homeSpeak, onSpeak)}
          className="w-full min-h-[150px] rounded-[2rem] bg-[#0F766E] border-[6px] border-[#115E59] text-white shadow-2xl flex items-center justify-center gap-6 px-6 active:scale-[0.98] transition"
        >
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-white/15">
            <Mic className="h-14 w-14 stroke-[2.8]" />
          </div>
          <span className="text-5xl font-black tracking-tight">{t.homeSpeak}</span>
        </button>

        <button
          type="button"
          onClick={() => tapAction(t.homePhoto, onPhoto)}
          className="w-full min-h-[150px] rounded-[2rem] bg-[#B45309] border-[6px] border-[#78350F] text-white shadow-2xl flex items-center justify-center gap-6 px-6 active:scale-[0.98] transition"
        >
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-white/15">
            <Camera className="h-14 w-14 stroke-[2.8]" />
          </div>
          <span className="text-5xl font-black tracking-tight">{t.homePhoto}</span>
        </button>
      </main>
    </div>
  )
}
