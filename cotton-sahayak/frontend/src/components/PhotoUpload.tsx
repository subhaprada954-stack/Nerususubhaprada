import { useEffect, useState } from 'react'
import { Camera, UploadCloud, ArrowLeft, CheckCircle2, AlertTriangle } from 'lucide-react'
import { api } from '../api'
import type { CallRecord, Diagnosis, PhotoRecord } from '../types'
import { DiagnosisCard } from './DiagnosisCard'

interface Props {
  initialCallId: string | null
  onBack: () => void
  onUploaded?: () => void
}

export function PhotoUpload({ initialCallId, onBack, onUploaded }: Props) {
  const [calls, setCalls] = useState<CallRecord[]>([])
  const [callId, setCallId] = useState(initialCallId || '')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uploadedPhoto, setUploadedPhoto] = useState<PhotoRecord | null>(null)
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null)

  useEffect(() => {
    void api.listCalls().then((res) => {
      setCalls(res.calls)
      if (!callId && res.calls.length > 0) {
        setCallId(res.calls[0].id)
      }
    })
  }, [callId])

  useEffect(() => {
    if (initialCallId) setCallId(initialCallId)
  }, [initialCallId])

  const handleFileChange = (selected: File | null) => {
    setFile(selected)
    setUploadedPhoto(null)
    if (selected) {
      setPreview(URL.createObjectURL(selected))
    } else {
      setPreview(null)
    }
  }

  const submit = async () => {
    if (!callId) {
      setError('Please select or start a call first so this photo attaches to it.')
      return
    }
    if (!file) {
      setError('Please choose a cotton leaf, stem, seed, root, or boll photo.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await api.uploadPhoto(callId, file)
      setUploadedPhoto(res.photo)
      setDiagnosis(res.diagnosis)
      onUploaded?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-field-800 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Call Simulator
        </button>
      </div>

      <div className="rounded-2xl border border-field-200 bg-white p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <Camera className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Send Crop Photo (Web Link)</h2>
            <p className="text-xs text-slate-500">
              Simulates the link sent during a phone call. Analyzed with Gemini Vision (or mock mode offline).
            </p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Linked Call Session
          </label>
          <select
            value={callId}
            onChange={(e) => setCallId(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white focus:border-field-600 focus:outline-none"
          >
            <option value="">-- Select a call --</option>
            {calls.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id} • {c.language || 'unselected'} • {c.predicted_name || c.stage} ({c.channel})
              </option>
            ))}
          </select>
        </div>

        <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-field-200 bg-cotton-50 p-8 text-center hover:border-field-600 transition">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
          />
          {preview ? (
            <img
              src={preview}
              alt="Selected cotton crop"
              className="mx-auto max-h-64 rounded-xl object-contain shadow-sm"
            />
          ) : (
            <div className="space-y-2 text-slate-600">
              <UploadCloud className="mx-auto h-10 w-10 text-field-600" />
              <p className="text-sm font-semibold">Tap to take or choose a photo</p>
              <p className="text-xs text-slate-400">JPEG, PNG, or WebP up to 8 MB</p>
            </div>
          )}
        </label>

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-800">
            {error}
          </div>
        )}

        <button
          onClick={() => void submit()}
          disabled={loading || !file || !callId}
          className="w-full rounded-xl bg-field-700 py-3 text-sm font-bold text-white hover:bg-field-800 disabled:opacity-40 transition"
        >
          {loading ? 'Analyzing photo...' : 'Upload & Analyze Photo'}
        </button>

        {uploadedPhoto && (
          <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 space-y-2 text-sm text-sky-950">
            <div className="flex items-center gap-2 font-semibold">
              {uploadedPhoto.analysis.needs_expert_confirmation ? (
                <AlertTriangle className="h-4 w-4 text-amber-600" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              )}
              Photo Analysis ({uploadedPhoto.analysis.mode})
            </div>
            <p>{uploadedPhoto.analysis.summary}</p>
            <div className="flex flex-wrap gap-3 text-xs text-sky-800">
              <span>Quality: {uploadedPhoto.analysis.image_quality}</span>
              <span>
                Confidence: {Math.round(uploadedPhoto.analysis.confidence * 100)}%
              </span>
              {uploadedPhoto.analysis.candidate_name && (
                <span>Candidate: {uploadedPhoto.analysis.candidate_name}</span>
              )}
            </div>
          </div>
        )}
      </div>

      {diagnosis && <DiagnosisCard diagnosis={diagnosis} />}
    </div>
  )
}
