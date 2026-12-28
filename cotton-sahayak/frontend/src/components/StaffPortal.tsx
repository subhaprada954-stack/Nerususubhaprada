import { useEffect, useState } from 'react'
import { BookOpen, LayoutDashboard, PhoneCall, Sprout } from 'lucide-react'
import { api } from '../api'
import { Dashboard } from './Dashboard'
import { KnowledgeBaseView } from './KnowledgeBaseView'
import type { HealthStatus, TelephonyStatus } from '../types'

type StaffTab = 'calls' | 'kb' | 'telephony'

export function StaffPortal() {
  const [tab, setTab] = useState<StaffTab>('calls')
  const [health, setHealth] = useState<HealthStatus | null>(null)
  const [telephony, setTelephony] = useState<TelephonyStatus | null>(null)

  useEffect(() => {
    void api.health().then(setHealth).catch(() => setHealth(null))
    void api.telephonyStatus().then(setTelephony).catch(() => setTelephony(null))
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B5D2E] text-white">
              <Sprout className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-900 leading-tight">
                Cotton Sahayak — Staff Portal
              </h1>
              <p className="text-xs text-slate-500">
                Call History • Escalations • Knowledge Base • Telephony
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTab('calls')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                tab === 'calls' ? 'bg-[#0B5D2E] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              Calls & Escalations
            </button>
            <button
              type="button"
              onClick={() => setTab('kb')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                tab === 'kb' ? 'bg-[#0B5D2E] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              Knowledge Base
            </button>
            <button
              type="button"
              onClick={() => setTab('telephony')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                tab === 'telephony' ? 'bg-[#0B5D2E] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <PhoneCall className="h-4 w-4" />
              Telephony Webhooks
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                health?.gemini_live ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}
            >
              {health ? (health.gemini_live ? 'Gemini Live' : 'Mock Mode') : 'Backend offline'}
            </span>
            <a
              href="/"
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              Open Farmer App
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6">
        {tab === 'calls' && <Dashboard refreshSignal={0} />}
        {tab === 'kb' && <KnowledgeBaseView />}
        {tab === 'telephony' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">
              Isolated Telephony Webhook Status (Twilio / Exotel)
            </h2>
            <p className="text-sm text-slate-600">
              Phone helpline webhooks live exclusively in <code>backend/app/telephony.py</code> so
              real PSTN/toll-free numbers connect to the exact same conversation engine without
              touching farmer web screens.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
                <div className="text-xs font-bold uppercase text-slate-500">Twilio (TwiML)</div>
                <div className="text-sm font-mono text-slate-800">POST /telephony/twilio/voice</div>
                <div className="text-sm font-mono text-slate-800">POST /telephony/twilio/gather?call_id=...</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
                <div className="text-xs font-bold uppercase text-slate-500">Exotel (India XML)</div>
                <div className="text-sm font-mono text-slate-800">POST /telephony/exotel/call</div>
                <div className="text-sm font-mono text-slate-800">POST /telephony/exotel/gather</div>
              </div>
            </div>
            <pre className="rounded-xl bg-slate-900 text-emerald-300 p-4 text-xs overflow-auto">
              {JSON.stringify(telephony || { status: 'Unavailable — check backend' }, null, 2)}
            </pre>
          </div>
        )}
      </main>
    </div>
  )
}
