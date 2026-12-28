import { useCallback, useEffect, useState } from 'react'
import {
  AlertTriangle,
  Bug,
  CheckCircle2,
  PhoneCall,
  RefreshCw,
  Sprout,
  Image as ImageIcon,
  X,
} from 'lucide-react'
import { api } from '../api'
import type { CallRecord, DashboardStats, MessageItem, PhotoRecord } from '../types'

const LANG_NAMES: Record<string, string> = {
  en: 'English',
  hi: 'Hindi',
  te: 'Telugu',
}

interface Props {
  refreshSignal: number
}

export function Dashboard({ refreshSignal }: Props) {
  const [calls, setCalls] = useState<CallRecord[]>([])
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [langFilter, setLangFilter] = useState('')
  const [escFilter, setEscFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<{
    call: CallRecord
    messages: MessageItem[]
    photos: PhotoRecord[]
  } | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [callsRes, statsRes] = await Promise.all([
        api.listCalls({
          language: langFilter || undefined,
          escalated: escFilter === 'yes' ? true : escFilter === 'no' ? false : undefined,
        }),
        api.getStats(),
      ])
      setCalls(callsRes.calls)
      setStats(statsRes)
    } finally {
      setLoading(false)
    }
  }, [langFilter, escFilter])

  useEffect(() => {
    void load()
  }, [load, refreshSignal])

  const openDetail = async (callId: string) => {
    const detail = await api.getCallDetail(callId)
    setSelected(detail)
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Calls" value={stats?.total_calls ?? 0} accent="text-field-800" />
        <StatCard label="Completed Calls" value={stats?.completed_calls ?? 0} accent="text-emerald-700" />
        <StatCard label="Escalated to Expert" value={stats?.escalated_calls ?? 0} accent="text-rose-700" />
        <StatCard label="Photos Analyzed" value={stats?.total_photos ?? 0} accent="text-sky-700" />
      </div>

      {/* Filters + Refresh */}
      <div className="rounded-2xl border border-field-200 bg-white shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900">Call History &amp; Transcripts</h2>
            <p className="text-xs text-slate-500">
              Click any call row to inspect the full transcript, confidence, photos, and escalation status.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white"
            >
              <option value="">All languages</option>
              <option value="te">Telugu</option>
              <option value="hi">Hindi</option>
              <option value="en">English</option>
            </select>
            <select
              value={escFilter}
              onChange={(e) => setEscFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white"
            >
              <option value="">All escalations</option>
              <option value="yes">Escalated only</option>
              <option value="no">Not escalated</option>
            </select>
            <button
              onClick={() => void load()}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-cotton-50 text-xs uppercase tracking-wide text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Call</th>
                <th className="px-4 py-3">Language</th>
                <th className="px-4 py-3">Predicted Condition</th>
                <th className="px-4 py-3">Confidence</th>
                <th className="px-4 py-3">Escalation</th>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400 text-xs">
                    Loading call history...
                  </td>
                </tr>
              )}
              {!loading && calls.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500 text-xs">
                    No calls yet. Start a voice call or text chat to populate the dashboard.
                  </td>
                </tr>
              )}
              {calls.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => void openDetail(c.id)}
                  className="hover:bg-field-50/70 cursor-pointer transition"
                >
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">
                    <div>{c.id}</div>
                    <div className="text-[11px] text-slate-400">
                      {c.message_count ?? 0} msgs • {c.photo_count ?? 0} photos
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {c.language ? LANG_NAMES[c.language] || c.language : 'Unset'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {c.predicted_name ? (
                      <div className="flex items-center gap-1.5">
                        {c.predicted_category === 'pest' ? (
                          <Bug className="h-3.5 w-3.5 text-orange-600 shrink-0" />
                        ) : (
                          <Sprout className="h-3.5 w-3.5 text-field-700 shrink-0" />
                        )}
                        <span className="font-medium text-slate-900">{c.predicted_name}</span>
                        {c.predicted_category === 'pest' && (
                          <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-semibold text-orange-800">
                            pest
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 italic">In progress ({c.stage})</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {c.confidence !== null ? (
                      <div className="flex items-center gap-2 min-w-[110px]">
                        <div className="h-2 w-16 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              c.confidence_label === 'high'
                                ? 'bg-emerald-600'
                                : c.confidence_label === 'medium'
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                            }`}
                            style={{ width: `${Math.round(c.confidence * 100)}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-700">
                          {Math.round(c.confidence * 100)}%
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {c.needs_escalation ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                        <AlertTriangle className="h-3 w-3" />
                        Escalated
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3 w-3" />
                        Standard
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{c.channel}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {new Date(c.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transcript Modal / Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="w-full max-w-2xl bg-white h-full overflow-y-auto shadow-2xl p-6 space-y-5">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Call {selected.call.id}
                </h3>
                <p className="text-xs text-slate-500">
                  {selected.call.channel} • Language:{' '}
                  {selected.call.language ? LANG_NAMES[selected.call.language] : 'unset'} • Status:{' '}
                  {selected.call.status}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 hover:bg-slate-100"
              >
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            {selected.call.needs_escalation && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900 flex items-start gap-2.5">
                <PhoneCall className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
                <div>
                  <strong>Escalated to expert / Kisan Call Centre (1800-180-1551)</strong>
                  <p className="mt-0.5">
                    Reasons: {selected.call.escalation_reasons.join(', ').replace(/_/g, ' ')}
                  </p>
                </div>
              </div>
            )}

            {selected.photos.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600 flex items-center gap-1.5">
                  <ImageIcon className="h-3.5 w-3.5" />
                  Uploaded Photos ({selected.photos.length})
                </h4>
                <div className="grid gap-3 sm:grid-cols-2">
                  {selected.photos.map((p) => (
                    <div key={p.id} className="rounded-xl border border-slate-200 p-2.5 space-y-2">
                      <img
                        src={p.url}
                        alt={p.filename}
                        className="h-36 w-full object-cover rounded-lg"
                      />
                      <div className="text-xs text-slate-700">
                        <p className="font-semibold">{p.analysis.candidate_name || 'Unclear photo'}</p>
                        <p className="text-slate-500 mt-0.5">{p.analysis.summary}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Full Transcript
              </h4>
              <div className="space-y-2.5 rounded-xl bg-cotton-50 p-4 border border-cotton-200">
                {selected.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                      m.role === 'user'
                        ? 'bg-field-700 text-white ml-10'
                        : 'bg-white text-slate-800 border border-slate-200 mr-6'
                    }`}
                  >
                    <div className="text-[10px] opacity-70 mb-0.5 font-semibold uppercase">
                      {m.role === 'user' ? 'Farmer' : 'Cotton Sahayak'} • {m.source}
                    </div>
                    {m.content}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className="rounded-2xl border border-field-200 bg-white p-5 shadow-sm">
      <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</div>
      <div className={`mt-1 text-3xl font-bold ${accent}`}>{value}</div>
    </div>
  )
}
