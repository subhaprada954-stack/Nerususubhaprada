import { Loader2, Mic, Volume2 } from 'lucide-react'
import { COPY } from './copy'
import type { LangCode } from '../../types'

export type VoiceState = 'idle' | 'listening' | 'thinking' | 'speaking'

interface VoiceOrbProps {
  state: VoiceState
  lang: LangCode
  onClick?: () => void
  size?: 'md' | 'lg'
}

export function VoiceOrb({ state, lang, onClick, size = 'lg' }: VoiceOrbProps) {
  const t = COPY[lang]
  const dim = size === 'lg' ? 'w-40 h-40 sm:w-44 sm:h-44' : 'w-32 h-32'
  const iconDim = size === 'lg' ? 'w-20 h-20' : 'w-14 h-14'

  const styleMap: Record<VoiceState, { bg: string; border: string; ring: string; label: string }> = {
    idle: {
      bg: 'bg-[#0B5D2E]',
      border: 'border-[#063B1C]',
      ring: 'bg-[#15803D]',
      label: t.tapToSpeak,
    },
    listening: {
      bg: 'bg-[#1D4ED8]',
      border: 'border-[#1E3A8A]',
      ring: 'bg-[#3B82F6]',
      label: t.listening,
    },
    thinking: {
      bg: 'bg-[#B45309]',
      border: 'border-[#78350F]',
      ring: 'bg-[#F59E0B]',
      label: t.thinking,
    },
    speaking: {
      bg: 'bg-[#047857]',
      border: 'border-[#064E3B]',
      ring: 'bg-[#10B981]',
      label: t.speaking,
    },
  }

  const s = styleMap[state]

  return (
    <div className="flex flex-col items-center gap-3 select-none">
      <button
        type="button"
        onClick={onClick}
        disabled={state === 'thinking' || !onClick}
        aria-label={s.label}
        className={`relative flex items-center justify-center rounded-full border-[6px] text-white shadow-xl transition-transform active:scale-95 ${dim} ${s.bg} ${s.border}`}
      >
        {(state === 'listening' || state === 'speaking') && (
          <>
            <span className={`absolute inset-0 rounded-full pulse-ring pointer-events-none ${s.ring}`} />
            <span className={`absolute -inset-3 rounded-full border-4 border-current opacity-40 pulse-ring-slow pointer-events-none`} />
          </>
        )}

        {state === 'thinking' && (
          <Loader2 className={`${iconDim} animate-spin stroke-[2.8]`} />
        )}
        {state === 'speaking' && (
          <div className="relative z-10 flex items-end gap-1.5 h-16">
            <span className="w-3 rounded-full bg-white sound-bar" style={{ animationDelay: '0s' }} />
            <span className="w-3 rounded-full bg-white sound-bar" style={{ animationDelay: '0.15s' }} />
            <span className="w-3 rounded-full bg-white sound-bar" style={{ animationDelay: '0.3s' }} />
            <span className="w-3 rounded-full bg-white sound-bar" style={{ animationDelay: '0.12s' }} />
          </div>
        )}
        {(state === 'idle' || state === 'listening') && (
          <Mic className={`relative z-10 ${iconDim} stroke-[2.6]`} />
        )}
      </button>

      <div className="inline-flex items-center gap-2 rounded-full bg-white border-2 border-[#0E1A12] px-4 py-1.5 text-lg font-black text-[#0E1A12] shadow-sm">
        {state === 'speaking' && <Volume2 className="h-5 w-5 text-[#047857]" />}
        <span>{s.label}</span>
      </div>
    </div>
  )
}
