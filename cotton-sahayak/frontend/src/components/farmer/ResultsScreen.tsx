import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Bug,
  ChevronLeft,
  ChevronRight,
  Leaf,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Volume2,
} from 'lucide-react'
import { COPY, KISAN_NUMBER } from './copy'
import { FarmerTopBar } from './FarmerTopBar'
import { Pictogram } from './Pictogram'
import { playChime, speakText, stopSpeaking } from '../../utils/speech'
import type { Diagnosis, LangCode } from '../../types'

interface ResultsScreenProps {
  lang: LangCode
  diagnosis: Diagnosis
  onBackHome: () => void
  onOpenSafety: () => void
  onTakeAnotherPhoto: () => void
  onAudioBlocked: () => void
}

export function ResultsScreen({
  lang,
  diagnosis,
  onBackHome,
  onOpenSafety,
  onTakeAnotherPhoto,
  onAudioBlocked,
}: ResultsScreenProps) {
  const t = COPY[lang]
  const steps = diagnosis.action_steps || []
  const [stepIdx, setStepIdx] = useState(0)
  const [speaking, setSpeaking] = useState(false)

  const urgency = diagnosis.urgency || (diagnosis.needs_escalation ? 'red' : 'yellow')
  const urgencyStyles = {
    green: {
      bg: 'bg-[#15803D] border-[#052E16] text-white',
      Icon: ShieldCheck,
    },
    yellow: {
      bg: 'bg-[#F59E0B] border-[#78350F] text-[#0E1A12]',
      Icon: AlertTriangle,
    },
    red: {
      bg: 'bg-[#B91C1C] border-[#450A0A] text-white',
      Icon: Siren,
    },
  }[urgency]

  const isPest = diagnosis.predicted_category === 'pest'
  const certaintyDots =
    diagnosis.confidence_label === 'high' ? 3 : diagnosis.confidence_label === 'medium' ? 2 : 1

  const currentStep = steps[stepIdx]

  const fullSummarySpeech = [
    diagnosis.urgency_label || '',
    `${diagnosis.predicted_name}.`,
    isPest ? t.pestBadge : t.diseaseBadge,
    diagnosis.certainty_simple || '',
    currentStep ? `${t.stepOf(stepIdx + 1, steps.length)}: ${currentStep.text}` : '',
    diagnosis.safe_treatment.needs_expert_review ? t.noDosageWarning : '',
  ]
    .filter(Boolean)
    .join('. ')

  const speakCurrent = (text: string) => {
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
    speakCurrent(fullSummarySpeech)
    return () => stopSpeaking()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [diagnosis.predicted_id, lang])

  const changeStep = (next: number) => {
    if (next < 0 || next >= steps.length) return
    playChime('tap')
    setStepIdx(next)
    speakCurrent(`${t.stepOf(next + 1, steps.length)}. ${steps[next].text}`)
  }

  const UrgIcon = urgencyStyles.Icon

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EC]">
      <FarmerTopBar
        lang={lang}
        onRepeat={() => speakCurrent(fullSummarySpeech)}
        onBack={() => {
          stopSpeaking()
          onBackHome()
        }}
        isSpeaking={speaking}
      />

      <main className="flex-1 mx-auto w-full max-w-xl flex flex-col gap-5 px-4 py-5 pb-10">
        {/* Urgency banner: Colour + Icon */}
        <div
          className={`w-full rounded-3xl border-[5px] px-5 py-4 flex items-center gap-4 shadow-lg ${urgencyStyles.bg}`}
        >
          <UrgIcon className="h-12 w-12 shrink-0 stroke-[2.8]" />
          <div className="text-2xl sm:text-3xl font-black leading-tight">
            {diagnosis.urgency_label || urgency.toUpperCase()}
          </div>
        </div>

        {/* Disease / Pest Photo + Badge + Simple Certainty */}
        <div className="rounded-[2rem] bg-white border-[5px] border-[#0E1A12] overflow-hidden shadow-xl">
          <div className="relative aspect-[16/10] bg-[#E2EFE5]">
            <img
              src={diagnosis.image_url || `/images/conditions/${diagnosis.predicted_id}.jpg`}
              alt={diagnosis.predicted_name}
              onError={(ev) => {
                const img = ev.currentTarget
                if (!img.dataset.fallbackApplied) {
                  img.dataset.fallbackApplied = '1'
                  img.src = `/images/conditions/${diagnosis.predicted_id}.svg`
                }
              }}
              className="w-full h-full object-cover"
            />
            <div
              className={`absolute top-3 left-3 inline-flex items-center gap-2 rounded-full border-4 px-4 py-1.5 text-lg font-black shadow-md ${
                isPest
                  ? 'bg-[#B91C1C] border-white text-white'
                  : 'bg-[#0B5D2E] border-white text-white'
              }`}
            >
              {isPest ? <Bug className="h-6 w-6" /> : <Leaf className="h-6 w-6" />}
              <span>{isPest ? t.pestBadge : t.diseaseBadge}</span>
            </div>
          </div>

          <div className="p-5 space-y-3">
            <h1 className="text-3xl font-black text-[#0E1A12] leading-tight">
              {diagnosis.predicted_name}
            </h1>

            {/* Simple visual certainty indicator */}
            <div className="flex items-center gap-3 rounded-2xl bg-[#F6F4EC] border-2 border-[#0E1A12]/20 px-4 py-2.5">
              <div className="flex items-center gap-1.5 shrink-0">
                {[1, 2, 3].map((n) => (
                  <span
                    key={n}
                    className={`h-5 w-5 rounded-full border-2 border-[#0E1A12] ${
                      n <= certaintyDots
                        ? urgency === 'red'
                          ? 'bg-[#B91C1C]'
                          : 'bg-[#0B5D2E]'
                        : 'bg-white'
                    }`}
                  />
                ))}
              </div>
              <span className="text-lg font-extrabold text-[#0E1A12] leading-snug">
                {diagnosis.certainty_simple}
              </span>
            </div>
          </div>
        </div>

        {/* One-picture-per-step spoken action cards */}
        {currentStep && (
          <div className="rounded-[2rem] bg-white border-[5px] border-[#0E1A12] p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#0E1A12] text-white px-4 py-1 text-lg font-black">
                {t.stepOf(stepIdx + 1, steps.length)}
              </span>
              <button
                type="button"
                onClick={() => speakCurrent(currentStep.text)}
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEF3C7] border-4 border-[#92400E] text-[#0E1A12] active:scale-95 transition"
              >
                <Volume2 className="h-8 w-8 stroke-[2.8]" />
              </button>
            </div>

            <div className="flex flex-col items-center gap-4 py-2">
              <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-[#E2EFE5] border-4 border-[#0B5D2E] text-[#0B5D2E]">
                <Pictogram name={currentStep.icon} className="w-16 h-16" />
              </div>
              <p className="text-center text-2xl font-extrabold text-[#0E1A12] leading-snug">
                {currentStep.text}
              </p>
            </div>

            {steps.length > 1 && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => changeStep(stepIdx - 1)}
                  className="min-h-[72px] rounded-2xl bg-[#F1F5F9] border-4 border-[#0E1A12] flex items-center justify-center gap-2 text-2xl font-black text-[#0E1A12] disabled:opacity-35 active:scale-95 transition"
                >
                  <ChevronLeft className="h-9 w-9 stroke-[3]" />
                  <span>{t.prev}</span>
                </button>
                <button
                  type="button"
                  disabled={stepIdx === steps.length - 1}
                  onClick={() => changeStep(stepIdx + 1)}
                  className="min-h-[72px] rounded-2xl bg-[#0B5D2E] border-4 border-[#063B1C] flex items-center justify-center gap-2 text-2xl font-black text-white disabled:opacity-35 active:scale-95 transition"
                >
                  <span>{t.next}</span>
                  <ChevronRight className="h-9 w-9 stroke-[3]" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Strict "needs expert review" dosage suppression notice */}
        {diagnosis.safe_treatment.needs_expert_review && (
          <div className="rounded-3xl bg-[#FEF3C7] border-4 border-[#B45309] p-4 flex items-center gap-4">
            <ShieldAlert className="h-12 w-12 shrink-0 text-[#92400E] stroke-[2.6]" />
            <div className="text-xl font-extrabold text-[#78350F] leading-snug">
              {t.noDosageWarning}
            </div>
          </div>
        )}

        {/* Next actions: Safety pictures + Kisan Expert + Retry photo */}
        <button
          type="button"
          onClick={() => {
            playChime('tap')
            onOpenSafety()
          }}
          className="w-full min-h-[92px] rounded-3xl bg-[#0F766E] border-[5px] border-[#042F2E] text-white shadow-xl flex items-center justify-center gap-4 px-5 text-3xl font-black active:scale-[0.98] transition"
        >
          <ShieldCheck className="h-11 w-11 stroke-[2.6]" />
          <span>{t.safetyButton}</span>
        </button>

        <a
          href={`tel:${KISAN_NUMBER.replace(/-/g, '')}`}
          className="w-full min-h-[92px] rounded-3xl bg-[#B91C1C] border-[5px] border-[#450A0A] text-white shadow-xl flex items-center justify-center gap-4 px-5 text-3xl font-black active:scale-[0.98] transition"
        >
          <PhoneCall className="h-11 w-11 stroke-[2.6]" />
          <span>{KISAN_NUMBER}</span>
        </a>

        <button
          type="button"
          onClick={() => {
            playChime('tap')
            onTakeAnotherPhoto()
          }}
          className="w-full min-h-[76px] rounded-3xl bg-white border-4 border-[#0E1A12] text-[#0E1A12] text-2xl font-black active:scale-[0.98] transition"
        >
          📷 {t.anotherPhoto}
        </button>
      </main>
    </div>
  )
}
