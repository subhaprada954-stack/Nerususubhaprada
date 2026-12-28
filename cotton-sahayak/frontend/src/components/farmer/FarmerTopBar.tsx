import { ArrowLeft, PhoneCall, Volume2 } from 'lucide-react'
import { COPY, KISAN_NUMBER } from './copy'
import type { LangCode } from '../../types'

interface FarmerTopBarProps {
  lang: LangCode
  onRepeat: () => void
  onBack?: () => void
  isSpeaking?: boolean
}

export function FarmerTopBar({ lang, onRepeat, onBack, isSpeaking }: FarmerTopBarProps) {
  const t = COPY[lang]
  return (
    <header className="sticky top-0 z-30 bg-[#FFFFFF] border-b-4 border-[#0E1A12] px-3 py-2.5 shadow-sm">
      <div className="mx-auto max-w-xl flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label={t.back}
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#F1F5F9] border-4 border-[#0E1A12] text-[#0E1A12] active:scale-95 transition"
            >
              <ArrowLeft className="h-9 w-9 stroke-[3]" />
            </button>
          )}
          <button
            type="button"
            onClick={onRepeat}
            aria-label={t.repeat}
            className={`relative flex h-16 items-center gap-1.5 sm:gap-2 rounded-2xl px-3 sm:px-4 border-4 font-black text-sm sm:text-lg active:scale-95 transition ${
              isSpeaking
                ? 'bg-[#0B5D2E] border-[#063B1C] text-white'
                : 'bg-[#FEF3C7] border-[#92400E] text-[#0E1A12]'
            }`}
          >
            <Volume2 className={`h-7 w-7 sm:h-8 sm:w-8 shrink-0 stroke-[2.8] ${isSpeaking ? 'animate-pulse' : ''}`} />
            <span className="leading-none">{t.repeat}</span>
          </button>
        </div>

        <a
          href={`tel:${KISAN_NUMBER.replace(/-/g, '')}`}
          aria-label={`${t.callExpert} ${KISAN_NUMBER}`}
          className="flex h-16 items-center gap-2 rounded-2xl bg-[#B91C1C] border-4 border-[#7F1D1D] px-3.5 text-white shadow active:scale-95 transition"
        >
          <PhoneCall className="h-7 w-7 shrink-0 stroke-[2.8]" />
          <div className="leading-tight text-left">
            <div className="text-[11px] font-bold uppercase tracking-wide opacity-95">
              {t.callExpert}
            </div>
            <div className="text-base sm:text-lg font-black tracking-tight tabular-nums">
              {KISAN_NUMBER}
            </div>
          </div>
        </a>
      </div>
    </header>
  )
}
