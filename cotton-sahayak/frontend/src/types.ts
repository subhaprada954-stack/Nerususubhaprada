export type LangCode = 'en' | 'hi' | 'te'

export interface MessageItem {
  id: number
  call_id: string
  role: 'user' | 'assistant'
  content: string
  source: string
  created_at: string
}

export interface SafeTreatment {
  immediate_action: string
  cultural_and_biological: string
  prevention: string
  pesticide_safety_note: string
  verified_chemical_options: Array<{
    label: string
    active_ingredient: string | null
    dosage: string | null
    verification_status: string
  }>
  unverified_options_suppressed: Array<{
    label: string
    verification_status: string
    dosage: null
    do_not_read_dosage: boolean
    review_note: string
  }>
  needs_expert_review: boolean
  review_disclaimer: string
}

export type UrgencyLevel = 'green' | 'yellow' | 'red'

export interface ActionStep {
  id: string
  number: string
  icon: string
  text: string
}

export interface SafetyPictogram {
  id: string
  icon: string
  text: string
}

export interface QuestionOption {
  value: string
  label: string
  spoken?: string
  sub?: string
  image?: string
  icon?: string
}

export interface QuestionUI {
  type:
    | 'language'
    | 'stages'
    | 'parts'
    | 'symptoms'
    | 'onset'
    | 'spread'
    | 'weather'
    | 'yes_no'
    | 'photo_or_skip'
    | 'results'
  options: QuestionOption[]
}

export interface Diagnosis {
  predicted_id: string
  predicted_name: string
  predicted_name_en: string
  predicted_category: 'disease' | 'pest'
  image_url?: string
  urgency?: UrgencyLevel
  urgency_label?: string
  confidence: number
  confidence_percent: number
  confidence_label: 'low' | 'medium' | 'high'
  certainty_simple?: string
  needs_another_photo?: boolean
  matched_signals: string[]
  needs_escalation: boolean
  escalation_reasons: string[]
  kisan_call_centre: string
  photo_used: boolean
  photo_summary: string | null
  action_steps?: ActionStep[]
  safety_pictograms?: SafetyPictogram[]
  safe_treatment: SafeTreatment
  spoken_response: string
  mode: string
}

export interface CallRecord {
  id: string
  channel: string
  caller_number: string | null
  language: LangCode | null
  stage: string
  status: 'active' | 'completed'
  slots: Record<string, string>
  predicted_id: string | null
  predicted_name: string | null
  predicted_category: 'disease' | 'pest' | null
  confidence: number | null
  confidence_label: 'low' | 'medium' | 'high' | null
  needs_escalation: boolean
  escalation_reasons: string[]
  diagnosis: Diagnosis | null
  photo_link: string | null
  created_at: string
  updated_at: string
  message_count?: number
  photo_count?: number
}

export interface PhotoAnalysis {
  mode: string
  model: string
  candidate_id: string | null
  candidate_name: string | null
  candidate_category: 'disease' | 'pest' | null
  confidence: number
  image_quality: string
  observed_features: string[]
  summary: string
  needs_expert_confirmation: boolean
}

export interface PhotoRecord {
  id: string
  call_id: string
  filename: string
  content_type: string
  url: string
  analysis: PhotoAnalysis
  created_at: string
}

export interface KBEntrySummary {
  id: string
  category: 'disease' | 'pest'
  name: Record<LangCode, string>
  affected_parts: string[]
  crop_stages: string[]
  severity_level: string
  urgency?: UrgencyLevel
  image_url?: string
  verification_status: 'verified' | 'needs expert review'
  has_readable_dosage: boolean
  source_reference: string
}

export interface KBEntryFull {
  id: string
  category: 'disease' | 'pest'
  name: Record<LangCode, string>
  crop_stages: string[]
  affected_parts: string[]
  severity_level: string
  urgency?: UrgencyLevel
  symptoms: { keywords: string[]; en: string; hi: string; te: string }
  immediate_action: Record<LangCode, string>
  prevention: Record<LangCode, string>
  treatment: {
    cultural_and_biological: Record<LangCode, string>
    chemical_options: Array<{
      label: string
      active_ingredient: string | null
      dosage: string | null
      verification_status: string
      do_not_read_dosage: boolean
      review_note?: string
    }>
  }
  source_reference?: string
}

export interface TelephonyStatus {
  telephony_enabled?: boolean
  twilio_configured?: boolean
  exotel_configured?: boolean
  endpoints?: Record<string, string>
  [key: string]: unknown
}

export interface HealthStatus {
  status: string
  mock_mode: boolean
  gemini_live: boolean
  voice_provider: string
  kb_entries: number
  kisan_call_centre: string
}

export interface DashboardStats {
  total_calls: number
  completed_calls: number
  escalated_calls: number
  total_photos: number
  calls_by_language: Record<string, number>
  top_conditions: Array<{
    id: string
    name: string
    category: string
    count: number
  }>
}
