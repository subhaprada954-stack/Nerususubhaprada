import { useEffect, useRef, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { FarmerTopBar } from './FarmerTopBar'
import { playChime, speakSequence, speakText } from '../../utils/speech'
import type { LangCode } from '../../types'

interface LanguageScreenProps {
  onSelect: (lang: LangCode) => void
  onAudioBlocked: () => void
}

const LANG_BUTTONS: Array<{
  code: LangCode
  native: string
  sub: string
  bg: string
  border: string
  prompt: string
}> = [
  {
    code: 'te',
    native: 'తెలుగు',
    sub: 'Telugu',
    bg: 'bg-[#0B5D2E] text-white',
    border: 'border-[#063B1C]',
    prompt: 'తెలుగు కోసం నొక్కండి',
  },
  {
    code: 'hi',
    native: 'हिन्दी',
    sub: 'Hindi',
    bg: 'bg-[#B45309] text-white',
    border: 'border-[#78350F]',
    prompt: 'हिंदी के लिए दबाएं',
  },
  {
    code: 'en',
    native: 'English',
    sub: 'English',
    bg: 'bg-[#1D4ED8] text-white',
    border: 'border-[#1E3A8A]',
    prompt: 'Tap for English',
  },
]

export function LanguageScreen({ onSelect, onAudioBlocked }: LanguageScreenProps) {
  const [speaking, setSpeaking] = useState(false)
  const [selected, setSelected] = useState<LangCode | null>(null)
  const advancedRef = useRef(false)
  const timerRef = useRef<number | null>(null)

  const speakAll = () => {
    speakSequence(
      LANG_BUTTONS.map((b) => ({ text: b.prompt, lang: b.code })),
      {
        onStart: () => setSpeaking(true),
        onEnd: () => setSpeaking(false),
        onBlocked: () => {
          setSpeaking(false)
          onAudioBlocked()
        },
      },
    )
  }

  useEffect(() => {
    speakAll()
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const finishSelect = (code: LangCode) => {
    if (advancedRef.current) return
    advancedRef.current = true
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    onSelect(code)
  }

  const handleTap = (btn: (typeof LANG_BUTTONS)[number]) => {
    if (advancedRef.current) return
    setSelected(btn.code)
    playChime('tap')
    speakText(btn.native, btn.code, {
      onEnd: () => finishSelect(btn.code),
    })
    // Advance smoothly even if the browser lacks a voice pack or skips onend
    timerRef.current = window.setTimeout(() => finishSelect(btn.code), 1200)
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EC]">
      <FarmerTopBar lang="en" onRepeat={speakAll} isSpeaking={speaking} />

      <main className="flex-1 mx-auto w-full max-w-xl flex flex-col justify-center gap-6 px-4 py-8">
        <div className="text-center">
          <div className="inline-flex items-center gap-3 rounded-full bg-white border-4 border-[#0E1A12] px-5 py-2 text-2xl font-black text-[#0E1A12] shadow-sm">
            <Volume2 className={`h-7 w-7 text-[#0B5D2E] ${speaking ? 'animate-pulse' : ''}`} />
            <span>Cotton Sahayak</span>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          {LANG_BUTTONS.map((btn) => (
            <button
              key={btn.code}
              type="button"
              onClick={() => handleTap(btn)}
              className={`w-full min-h-[124px] rounded-3xl border-[6px] shadow-xl flex items-center justify-between px-8 active:scale-[0.98] transition ${btn.bg} ${btn.border} ${
                selected === btn.code ? 'ring-8 ring-amber-300 scale-[1.01]' : ''
              }`}
            >
              <Volume2 className="h-12 w-12 shrink-0 stroke-[2.6]" />
              <div className="text-center flex-1">
                <div className="text-5xl font-black leading-tight tracking-tight">
                  {btn.native}
                </div>
                <div className="text-lg font-bold opacity-90 mt-1">{btn.sub}</div>
              </div>
              <span className="w-12" />
            </button>
          ))}
        </div>
      </main>
    </div>
  )
}
