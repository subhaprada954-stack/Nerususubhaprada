import { useEffect, useState } from 'react'
import { AlertTriangle, BookOpen, Bug, Sprout } from 'lucide-react'
import { api } from '../api'
import type { KBEntrySummary } from '../types'

export function KnowledgeBaseView() {
  const [entries, setEntries] = useState<KBEntrySummary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    void api
      .listKB()
      .then((res) => setEntries(res.entries))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-field-200 bg-white p-5 shadow-sm flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-field-100 text-field-800 shrink-0">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Editable Knowledge Base (Safety Audit)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Source file: <code>backend/data/knowledge_base.json</code>. All unverified chemical dosages are blocked from being read aloud.
            </p>
          </div>
        </div>
        <div className="text-xs font-semibold text-field-800 bg-field-50 px-3 py-1.5 rounded-full border border-field-200">
          {entries.filter((e) => e.category === 'disease').length} diseases •{' '}
          {entries.filter((e) => e.category === 'pest').length} pests
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500 text-center py-8">Loading knowledge base...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {entries.map((entry) => {
            const isPest = entry.category === 'pest'
            return (
              <div
                key={entry.id}
                className="rounded-2xl border border-field-200 bg-white p-4 shadow-sm flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      isPest ? 'bg-orange-100 text-orange-800' : 'bg-field-100 text-field-800'
                    }`}
                  >
                    {isPest ? <Bug className="h-3 w-3" /> : <Sprout className="h-3 w-3" />}
                    {isPest ? 'pest' : 'disease'}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                    <AlertTriangle className="h-3 w-3" />
                    {entry.verification_status}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{entry.name.en}</h3>
                  <p className="text-xs text-slate-600 mt-0.5">{entry.name.hi}</p>
                  <p className="text-xs text-slate-600">{entry.name.te}</p>
                </div>
                <div className="mt-auto pt-2 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
                  <p>
                    <strong>Parts:</strong> {entry.affected_parts.join(', ')}
                  </p>
                  <p>
                    <strong>Severity:</strong> {entry.severity_level} •{' '}
                    <strong>Dosage readable:</strong> {entry.has_readable_dosage ? 'Yes' : 'No (blocked)'}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
