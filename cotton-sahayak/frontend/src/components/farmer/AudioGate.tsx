import { Volume2 } from 'lucide-react'

interface AudioGateProps {
  onStart: () => void
}

export function AudioGate({ onStart }: AudioGateProps) {
  return (
    <div className="min-h-screen bg-[#FFFDF7] flex flex-col items-center justify-center p-6 select-none">
      <button
        type="button"
        onClick={onStart}
        aria-label="Start audio"
        className="relative flex items-center justify-center w-64 h-64 sm:w-72 sm:h-72 rounded-full bg-[#0B5D2E] text-white shadow-2xl border-[8px] border-[#063B1C] active:scale-95 transition-transform focus:outline-none focus:ring-8 focus:ring-amber-400"
      >
        <span className="absolute inset-0 rounded-full bg-[#15803D] pulse-ring pointer-events-none" />
        <span className="absolute -inset-4 rounded-full border-4 border-amber-400 pulse-ring-slow pointer-events-none" />
        <Volume2 className="relative z-10 w-32 h-32 stroke-[2.5]" />
      </button>

      <div className="mt-10 text-center space-y-2">
        <div className="text-3xl sm:text-4xl font-black text-[#0E1A12] tracking-tight">
          Cotton Sahayak
        </div>
        <div className="text-2xl font-extrabold text-[#0B5D2E]">
          తెలుగు • हिन्दी • English
        </div>
      </div>
    </div>
  )
}
