import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Home, PhoneCall, ShieldAlert, Volume2 } from 'lucide-react'
import { COPY, KISAN_NUMBER } from './copy'
import { FarmerTopBar } from './FarmerTopBar'
import { Pictogram } from './Pictogram'
import { playChime, speakText, stopSpeaking } from '../../utils/speech'
import type { LangCode, SafetyPictogram } from '../../types'

interface SafetyScreenProps {
  lang: LangCode
  items: SafetyPictogram[]
  onBack: () => void
  onHome: () => void
  onAudioBlocked: () => void
}

const FALLBACK_ITEMS: Record<LangCode, SafetyPictogram[]> = {
  en: [
    { id: 'mask', icon: 'mask', text: 'Wear a mask and gloves.' },
    { id: 'shirt', icon: 'shirt', text: 'Wear full-sleeve clothes.' },
    { id: 'wind', icon: 'wind', text: 'Spray along the wind direction.' },
    { id: 'no_eat', icon: 'no_eat', text: 'Do not eat or smoke while spraying.' },
    { id: 'wash', icon: 'wash', text: 'Wash hands and face with soap afterwards.' },
    { id: 'kids', icon: 'kids_safe', text: 'Keep bottles away from children and cattle.' },
  ],
  hi: [
    { id: 'mask', icon: 'mask', text: 'मास्क और दस्ताने पहनें।' },
    { id: 'shirt', icon: 'shirt', text: 'पूरी बांह के कपड़े पहनें।' },
    { id: 'wind', icon: 'wind', text: 'हवा की दिशा में छिड़काव करें।' },
    { id: 'no_eat', icon: 'no_eat', text: 'छिड़काव के समय कुछ खाएं या धूम्रपान न करें।' },
    { id: 'wash', icon: 'wash', text: 'बाद में साबुन से हाथ-मुंह धोएं।' },
    { id: 'kids', icon: 'kids_safe', text: 'बोतलें बच्चों और पशुओं से दूर रखें।' },
  ],
  te: [
    { id: 'mask', icon: 'mask', text: 'మాస్క్ మరియు గ్లౌజులు ధరించండి.' },
    { id: 'shirt', icon: 'shirt', text: 'పూర్తి చేతుల బట్టలు ధరించండి.' },
    { id: 'wind', icon: 'wind', text: 'గాలి వీచే దిశలోనే పిచికారీ చేయండి.' },
    { id: 'no_eat', icon: 'no_eat', text: 'పిచికారీ సమయంలో తినడం, పొగత్రాగడం వద్దు.' },
    { id: 'wash', icon: 'wash', text: 'తర్వాత సబ్బుతో చేతులు, ముఖం కడుక్కోండి.' },
    { id: 'kids', icon: 'kids_safe', text: 'మందు సీసాలు పిల్లలు, పశువులకు దూరంగా ఉంచండి.' },
  ],
}

export function SafetyScreen({ lang, items, onBack, onHome, onAudioBlocked }: SafetyScreenProps) {
  const t = COPY[lang]
  const rules = items.length > 0 ? items : FALLBACK_ITEMS[lang]
  const [idx, setIdx] = useState(0)
  const [speaking, setSpeaking] = useState(false)

  const current = rules[idx]

  const speakRule = (text: string) => {
    speakText(text, lang, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onBlocked: () => {
        setSpeaking(false)
        onAudioBlocked()
      },
    })
  }

  useEffect(() => {
    speakRule(`${t.safetyTitle}. ${rules[0].text}`)
    return () => stopSpeaking()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang])

  const go = (next: number) => {
    if (next < 0 || next >= rules.length) return
    playChime('tap')
    setIdx(next)
    speakRule(rules[next].text)
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FEF3C7]">
      <FarmerTopBar
        lang={lang}
        onRepeat={() => speakRule(current.text)}
        onBack={() => {
          stopSpeaking()
          onBack()
        }}
        isSpeaking={speaking}
      />

      <main className="flex-1 mx-auto w-full max-w-xl flex flex-col justify-between gap-5 px-4 py-6">
        <div className="flex items-center justify-center gap-3 text-3xl font-black text-[#78350F]">
          <ShieldAlert className="h-10 w-10 stroke-[2.8]" />
          <span>{t.safetyTitle}</span>
        </div>

        {/* One big safety picture card at a time */}
        <div className="rounded-[2rem] bg-white border-[6px] border-[#92400E] p-6 shadow-2xl flex flex-col items-center gap-6">
          <div className="w-full flex items-center justify-between">
            <span className="rounded-full bg-[#92400E] text-white px-4 py-1 text-xl font-black">
              {idx + 1} / {rules.length}
            </span>
            <button
              type="button"
              onClick={() => speakRule(current.text)}
              className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEF3C7] border-4 border-[#92400E] text-[#78350F] active:scale-95 transition"
            >
              <Volume2 className="h-8 w-8 stroke-[2.8]" />
            </button>
          </div>

          <div className="flex h-44 w-44 items-center justify-center rounded-[2rem] bg-[#FEF3C7] border-[5px] border-[#B45309] text-[#78350F]">
            <Pictogram name={current.icon} className="w-28 h-28" />
          </div>

          <p className="text-center text-3xl font-black text-[#0E1A12] leading-snug">
            {current.text}
          </p>

          <div className="w-full flex justify-center gap-2">
            {rules.map((r, i) => (
              <span
                key={r.id}
                className={`h-4 rounded-full transition-all ${
                  i === idx ? 'w-10 bg-[#92400E]' : 'w-4 bg-[#FCD34D]'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => go(idx - 1)}
            className="min-h-[82px] rounded-3xl bg-white border-4 border-[#0E1A12] flex items-center justify-center gap-2 text-2xl font-black text-[#0E1A12] disabled:opacity-35 active:scale-95 transition"
          >
            <ChevronLeft className="h-10 w-10 stroke-[3]" />
            <span>{t.prev}</span>
          </button>
          {idx < rules.length - 1 ? (
            <button
              type="button"
              onClick={() => go(idx + 1)}
              className="min-h-[82px] rounded-3xl bg-[#0B5D2E] border-4 border-[#063B1C] flex items-center justify-center gap-2 text-2xl font-black text-white active:scale-95 transition"
            >
              <span>{t.next}</span>
              <ChevronRight className="h-10 w-10 stroke-[3]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                playChime('tap')
                onHome()
              }}
              className="min-h-[82px] rounded-3xl bg-[#0B5D2E] border-4 border-[#063B1C] flex items-center justify-center gap-2 text-2xl font-black text-white active:scale-95 transition"
            >
              <Home className="h-8 w-8 stroke-[2.8]" />
              <span>{t.doneHome}</span>
            </button>
          )}
        </div>

        <a
          href={`tel:${KISAN_NUMBER.replace(/-/g, '')}`}
          className="w-full min-h-[78px] rounded-3xl bg-[#B91C1C] border-4 border-[#450A0A] text-white flex items-center justify-center gap-3 text-2xl font-black shadow-lg active:scale-95 transition"
        >
          <PhoneCall className="h-8 w-8 stroke-[2.8]" />
          <span>{KISAN_NUMBER}</span>
        </a>
      </main>
    </div>
  )
}
