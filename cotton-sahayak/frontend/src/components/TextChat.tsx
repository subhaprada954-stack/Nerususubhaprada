import { useEffect, useRef, useState } from 'react'
import { Camera, MessageSquarePlus, Send } from 'lucide-react'
import { api } from '../api'
import type { CallRecord, Diagnosis, MessageItem } from '../types'
import { DiagnosisCard } from './DiagnosisCard'

interface Props {
  onOpenPhoto: (callId: string) => void
  onCallUpdated?: () => void
}

export function TextChat({ onOpenPhoto, onCallUpdated }: Props) {
  const [call, setCall] = useState<CallRecord | null>(null)
  const [messages, setMessages] = useState<MessageItem[]>([])
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, diagnosis])

  const startSession = async () => {
    setLoading(true)
    setError(null)
    setDiagnosis(null)
    try {
      const res = await api.startCall('web_chat')
      setCall(res.call)
      setMessages(res.messages)
      onCallUpdated?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start chat.')
    } finally {
      setLoading(false)
    }
  }

  const send = async (text: string) => {
    if (!call || !text.trim()) return
    setLoading(true)
    setError(null)
    setInput('')
    try {
      const res = await api.sendMessage(call.id, text.trim(), 'text')
      setCall(res.call)
      setMessages(res.messages)
      if (res.diagnosis) setDiagnosis(res.diagnosis)
      onCallUpdated?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message.')
    } finally {
      setLoading(false)
    }
  }

  const quickReplies =
    call?.stage === 'ask_language'
      ? ['Telugu', 'Hindi', 'English']
      : call?.stage === 'photo_offer'
        ? ['skip']
        : []

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <div className="rounded-2xl border border-field-200 bg-white shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900">Text Chat (Silent Test Mode)</h2>
            <p className="text-xs text-slate-500">
              Same 1-question-at-a-time helpline engine as voice calls, persisted to SQLite.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {call && (
              <button
                onClick={() => onOpenPhoto(call.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
              >
                <Camera className="h-3.5 w-3.5" />
                Send Photo Link
              </button>
            )}
            <button
              onClick={() => void startSession()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-field-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-field-800 disabled:opacity-50"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              {call ? 'New Chat' : 'Start Chat'}
            </button>
          </div>
        </div>

        <div className="h-[420px] overflow-y-auto p-4 space-y-3 bg-cotton-50/60">
          {!call && (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-500">
              <p className="text-sm font-medium">Click &ldquo;Start Chat&rdquo; to test the full diagnostic flow.</p>
            </div>
          )}
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line shadow-sm ${
                  m.role === 'user'
                    ? 'bg-field-700 text-white rounded-br-sm'
                    : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {quickReplies.length > 0 && (
          <div className="px-4 pt-2 flex flex-wrap gap-2">
            {quickReplies.map((q) => (
              <button
                key={q}
                onClick={() => void send(q)}
                className="rounded-full border border-field-200 bg-field-50 px-3 py-1 text-xs font-semibold text-field-800 hover:bg-field-100"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {error && <p className="px-4 pt-2 text-xs text-rose-600">{error}</p>}

        <form
          onSubmit={(e) => {
            e.preventDefault()
            void send(input)
          }}
          className="p-3 border-t border-slate-100 flex gap-2"
        >
          <input
            type="text"
            disabled={!call || loading}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={call ? 'Type farmer reply...' : 'Start a chat first...'}
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-field-600 focus:outline-none disabled:bg-slate-50"
          />
          <button
            type="submit"
            disabled={!call || loading || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-field-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-field-800 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
            Send
          </button>
        </form>
      </div>

      {diagnosis && <DiagnosisCard diagnosis={diagnosis} />}
    </div>
  )
}
