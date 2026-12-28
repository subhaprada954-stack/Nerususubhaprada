import { useState } from 'react'
import { AudioGate } from './components/farmer/AudioGate'
import { CallSimulatorScreen } from './components/farmer/CallSimulatorScreen'
import { HomeScreen } from './components/farmer/HomeScreen'
import { LanguageScreen } from './components/farmer/LanguageScreen'
import { PhotoCaptureScreen } from './components/farmer/PhotoCaptureScreen'
import { ResultsScreen } from './components/farmer/ResultsScreen'
import { SafetyScreen } from './components/farmer/SafetyScreen'
import { UnsureScreen } from './components/farmer/UnsureScreen'
import { VoiceFlowScreen } from './components/farmer/VoiceFlowScreen'
import { StaffPortal } from './components/StaffPortal'
import { unlockAudio } from './utils/speech'
import type { Diagnosis, LangCode } from './types'

type FarmerScreen =
  | 'language'
  | 'home'
  | 'voice'
  | 'photo'
  | 'call'
  | 'results'
  | 'unsure'
  | 'safety'

function getRoute(): { isStaff: boolean; photoCallId: string | null } {
  const path = window.location.pathname
  if (path.startsWith('/staff')) return { isStaff: true, photoCallId: null }
  const photoMatch = path.match(/^\/photo\/([^/]+)/)
  if (photoMatch) return { isStaff: false, photoCallId: decodeURIComponent(photoMatch[1]) }
  return { isStaff: false, photoCallId: null }
}

export default function App() {
  const route = getRoute()
  if (route.isStaff) {
    return <StaffPortal />
  }

  return <FarmerApp initialPhotoCallId={route.photoCallId} />
}

function FarmerApp({ initialPhotoCallId }: { initialPhotoCallId: string | null }) {
  const [audioBlocked, setAudioBlocked] = useState(false)
  const [lang, setLang] = useState<LangCode>('en')
  const [screen, setScreen] = useState<FarmerScreen>(initialPhotoCallId ? 'photo' : 'language')
  const [activeCallId, setActiveCallId] = useState<string | null>(initialPhotoCallId)
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null)

  const handleAudioStart = () => {
    unlockAudio()
    setAudioBlocked(false)
  }

  const handleDiagnosis = (diag: Diagnosis, callId: string) => {
    setDiagnosis(diag)
    setActiveCallId(callId)
    if (diag.needs_another_photo || diag.confidence_label === 'low') {
      setScreen('unsure')
    } else {
      setScreen('results')
    }
  }

  if (audioBlocked) {
    return <AudioGate onStart={handleAudioStart} />
  }

  switch (screen) {
    case 'language':
      return (
        <LanguageScreen
          onAudioBlocked={() => setAudioBlocked(true)}
          onSelect={(chosen) => {
            setLang(chosen)
            setScreen('home')
          }}
        />
      )

    case 'home':
      return (
        <HomeScreen
          lang={lang}
          onAudioBlocked={() => setAudioBlocked(true)}
          onChangeLanguage={() => setScreen('language')}
          onCall={() => {
            setActiveCallId(null)
            setScreen('call')
          }}
          onSpeak={() => {
            setActiveCallId(null)
            setScreen('voice')
          }}
          onPhoto={() => {
            setActiveCallId(null)
            setScreen('photo')
          }}
        />
      )

    case 'voice':
      return (
        <VoiceFlowScreen
          lang={lang}
          onAudioBlocked={() => setAudioBlocked(true)}
          onBack={() => setScreen('home')}
          onPhotoRequested={(callId) => {
            setActiveCallId(callId)
            setScreen('photo')
          }}
          onDiagnosisReady={handleDiagnosis}
        />
      )

    case 'photo':
      return (
        <PhotoCaptureScreen
          lang={lang}
          existingCallId={activeCallId}
          onAudioBlocked={() => setAudioBlocked(true)}
          onBack={() => setScreen('home')}
          onResult={handleDiagnosis}
        />
      )

    case 'call':
      return (
        <CallSimulatorScreen
          lang={lang}
          onAudioBlocked={() => setAudioBlocked(true)}
          onBack={() => setScreen('home')}
          onPhotoRequested={(callId) => {
            setActiveCallId(callId)
            setScreen('photo')
          }}
          onDiagnosisReady={handleDiagnosis}
        />
      )

    case 'results':
      return diagnosis ? (
        <ResultsScreen
          lang={lang}
          diagnosis={diagnosis}
          onAudioBlocked={() => setAudioBlocked(true)}
          onBackHome={() => setScreen('home')}
          onOpenSafety={() => setScreen('safety')}
          onTakeAnotherPhoto={() => setScreen('photo')}
        />
      ) : (
        <HomeScreen
          lang={lang}
          onAudioBlocked={() => setAudioBlocked(true)}
          onChangeLanguage={() => setScreen('language')}
          onCall={() => setScreen('call')}
          onSpeak={() => setScreen('voice')}
          onPhoto={() => setScreen('photo')}
        />
      )

    case 'unsure':
      return (
        <UnsureScreen
          lang={lang}
          onAudioBlocked={() => setAudioBlocked(true)}
          onBackHome={() => setScreen('home')}
          onAnotherPhoto={() => setScreen('photo')}
        />
      )

    case 'safety':
      return (
        <SafetyScreen
          lang={lang}
          items={diagnosis?.safety_pictograms || []}
          onAudioBlocked={() => setAudioBlocked(true)}
          onBack={() => setScreen(diagnosis ? 'results' : 'home')}
          onHome={() => setScreen('home')}
        />
      )
  }
}
