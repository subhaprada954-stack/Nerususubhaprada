import type {
  CallRecord,
  DashboardStats,
  Diagnosis,
  HealthStatus,
  KBEntryFull,
  KBEntrySummary,
  LangCode,
  MessageItem,
  PhotoRecord,
  QuestionUI,
  TelephonyStatus,
} from './types'

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init)
  if (!res.ok) {
    let detail = `Request failed (${res.status})`
    try {
      const body = await res.json()
      if (body?.detail) detail = String(body.detail)
    } catch {
      // ignore parse errors
    }
    throw new Error(detail)
  }
  return (await res.json()) as T
}

export interface TurnResponse {
  call: CallRecord
  reply: string
  stage: string
  language?: LangCode | null
  photo_link: string | null
  question_ui?: QuestionUI
  diagnosis?: Diagnosis | null
  messages: MessageItem[]
  tts?: {
    provider: string
    locale: string
    use_browser_tts: boolean
  }
}

export const api = {
  health: () => requestJson<HealthStatus>('/api/health'),

  startCall: (channel: 'web_chat' | 'voice_sim' | 'twilio' | 'exotel', language?: LangCode) =>
    requestJson<TurnResponse>('/api/chat/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel, language }),
    }),

  sendMessage: (callId: string, message: string, source: 'text' | 'voice' = 'text') =>
    requestJson<TurnResponse>('/api/chat/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ call_id: callId, message, source }),
    }),

  sendVoiceTurn: (callId: string, transcript: string) =>
    requestJson<TurnResponse>('/api/voice/turn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ call_id: callId, transcript }),
    }),

  endCall: (callId: string) =>
    requestJson<{ call: CallRecord }>(`/api/chat/${callId}/end`, { method: 'POST' }),

  uploadPhoto: async (callId: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return requestJson<{
      photo: PhotoRecord
      call: CallRecord
      diagnosis: Diagnosis
      reply: string
    }>(`/api/photos/${callId}`, { method: 'POST', body: form })
  },

  listCalls: (params?: { language?: string; escalated?: boolean; status?: string }) => {
    const qs = new URLSearchParams()
    if (params?.language) qs.set('language', params.language)
    if (params?.escalated !== undefined) qs.set('escalated', String(params.escalated))
    if (params?.status) qs.set('status', params.status)
    const suffix = qs.toString() ? `?${qs.toString()}` : ''
    return requestJson<{ calls: CallRecord[] }>(`/api/calls${suffix}`)
  },

  getCallDetail: (callId: string) =>
    requestJson<{ call: CallRecord; messages: MessageItem[]; photos: PhotoRecord[] }>(
      `/api/calls/${callId}`,
    ),

  getStats: () => requestJson<DashboardStats>('/api/calls/stats'),

  listKB: () => requestJson<{ metadata: Record<string, unknown>; entries: KBEntrySummary[] }>('/api/kb'),

  getKBEntry: (entryId: string, lang: LangCode = 'en') =>
    requestJson<{ entry: KBEntryFull; image_url: string }>(`/api/kb/${encodeURIComponent(entryId)}?lang=${lang}`),

  updateKBEntry: (entryId: string, patch: Record<string, unknown>) =>
    requestJson<{ entry: KBEntryFull }>(`/api/kb/${encodeURIComponent(entryId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }),

  telephonyStatus: () => requestJson<TelephonyStatus>('/telephony/status'),
}
