import { AlertTriangle, Bug, ShieldCheck, Sprout, PhoneCall, CheckCircle2 } from 'lucide-react'
import type { Diagnosis } from '../types'

interface Props {
  diagnosis: Diagnosis
}

export function DiagnosisCard({ diagnosis }: Props) {
  const isPest = diagnosis.predicted_category === 'pest'
  const confColor =
    diagnosis.confidence_label === 'high'
      ? 'bg-emerald-600'
      : diagnosis.confidence_label === 'medium'
        ? 'bg-amber-500'
        : 'bg-rose-500'

  return (
    <div className="rounded-2xl border border-field-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                isPest ? 'bg-orange-100 text-orange-800' : 'bg-field-100 text-field-800'
              }`}
            >
              {isPest ? <Bug className="h-3.5 w-3.5" /> : <Sprout className="h-3.5 w-3.5" />}
              {isPest ? 'Pest (not a disease)' : 'Disease'}
            </span>
            {diagnosis.safe_treatment.needs_expert_review && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                <AlertTriangle className="h-3.5 w-3.5" />
                Chemical dosage: needs expert review
              </span>
            )}
            {diagnosis.photo_used && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Photo analyzed
              </span>
            )}
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            Likely: {diagnosis.predicted_name}
          </h3>
          <p className="text-xs text-slate-500">
            Preliminary assessment only — never a certain diagnosis.
          </p>
        </div>

        <div className="min-w-[140px] text-right">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">
            Confidence: {diagnosis.confidence_label}
          </div>
          <div className="text-2xl font-bold text-slate-900">{diagnosis.confidence_percent}%</div>
          <div className="mt-1 h-2 w-full rounded-full bg-slate-200 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${confColor}`}
              style={{ width: `${Math.min(100, diagnosis.confidence_percent)}%` }}
            />
          </div>
        </div>
      </div>

      {diagnosis.needs_escalation && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-rose-900">
          <PhoneCall className="h-5 w-5 shrink-0 mt-0.5 text-rose-600" />
          <div className="text-sm">
            <p className="font-semibold">Expert referral recommended</p>
            <p className="mt-0.5 text-rose-800">
              Please speak with your local Agriculture Officer or call the{' '}
              <strong>Kisan Call Centre ({diagnosis.kisan_call_centre})</strong> (toll-free).
            </p>
            {diagnosis.escalation_reasons.length > 0 && (
              <p className="mt-1 text-xs text-rose-700">
                Reasons: {diagnosis.escalation_reasons.join(', ').replace(/_/g, ' ')}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-xl bg-cotton-50 p-3.5 border border-cotton-200">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-field-800 mb-1">
            Immediate Action
          </h4>
          <p className="text-sm text-slate-700 leading-relaxed">
            {diagnosis.safe_treatment.immediate_action}
          </p>
        </div>
        <div className="rounded-xl bg-cotton-50 p-3.5 border border-cotton-200">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-field-800 mb-1">
            Safe Management (KB)
          </h4>
          <p className="text-sm text-slate-700 leading-relaxed">
            {diagnosis.safe_treatment.cultural_and_biological}
          </p>
        </div>
        <div className="rounded-xl bg-cotton-50 p-3.5 border border-cotton-200">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-field-800 mb-1">
            Prevention
          </h4>
          <p className="text-sm text-slate-700 leading-relaxed">
            {diagnosis.safe_treatment.prevention}
          </p>
        </div>
      </div>

      {diagnosis.safe_treatment.review_disclaimer && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <strong>Unverified dosage protection:</strong> {diagnosis.safe_treatment.review_disclaimer}
        </div>
      )}

      <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
        <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" />
        <p>{diagnosis.safe_treatment.pesticide_safety_note}</p>
      </div>
    </div>
  )
}
