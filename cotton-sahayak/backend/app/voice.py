"""Pluggable STT/TTS voice adapter supporting Telugu (te-IN), Hindi (hi-IN), and English (en-IN)."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from app.config import Settings

LANGUAGE_LOCALES: dict[str, str] = {
    "en": "en-IN",
    "hi": "hi-IN",
    "te": "te-IN",
}

LANGUAGE_LABELS: dict[str, dict[str, str]] = {
    "en": {"label": "English", "native": "English", "locale": "en-IN"},
    "hi": {"label": "Hindi", "native": "हिन्दी", "locale": "hi-IN"},
    "te": {"label": "Telugu", "native": "తెలుగు", "locale": "te-IN"},
}


@dataclass(frozen=True)
class VoiceCapabilities:
    provider: str
    mode: str
    supported_languages: list[dict[str, str]]
    server_stt_enabled: bool
    server_tts_enabled: bool
    browser_fallback_recommended: bool


class VoiceAdapter:
    """Abstraction over speech-to-text and text-to-speech providers.

    In default mock mode, the React Call Simulator uses the browser Web Speech API
    for zero-key Telugu, Hindi, and English microphone & speaker support.
    Cloud providers (Google Cloud Speech, Azure, Sarvam AI, etc.) can be wired
    directly into transcribe() and synthesize() without changing route handlers.
    """

    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    @property
    def has_cloud_stt(self) -> bool:
        return self.settings.voice_provider not in ("mock", "browser", "") and bool(self.settings.stt_api_key)

    @property
    def has_cloud_tts(self) -> bool:
        return self.settings.voice_provider not in ("mock", "browser", "") and bool(self.settings.tts_api_key)

    def capabilities(self) -> VoiceCapabilities:
        return VoiceCapabilities(
            provider=self.settings.voice_provider or "mock",
            mode="cloud" if (self.has_cloud_stt or self.has_cloud_tts) else "browser_and_mock",
            supported_languages=[
                {"code": code, **meta} for code, meta in LANGUAGE_LABELS.items()
            ],
            server_stt_enabled=self.has_cloud_stt,
            server_tts_enabled=self.has_cloud_tts,
            browser_fallback_recommended=not (self.has_cloud_stt and self.has_cloud_tts),
        )

    def transcribe(self, *, audio_bytes: bytes, content_type: str, language: str = "en", transcript_hint: str | None = None) -> dict[str, Any]:
        locale = LANGUAGE_LOCALES.get(language, "en-IN")
        if self.has_cloud_stt:
            # Extension hook for production cloud STT (e.g., Google Cloud STT / Sarvam / Azure).
            raise NotImplementedError(
                f"Cloud STT provider '{self.settings.voice_provider}' is configured with an API key "
                "but no SDK adapter is plugged in yet."
            )
        return {
            "provider": "mock",
            "locale": locale,
            "bytes_received": len(audio_bytes),
            "content_type": content_type,
            "transcript": (transcript_hint or "").strip(),
            "note": "Running in mock/browser STT mode; browser Web Speech API handles live microphone transcription.",
        }

    def synthesize(self, *, text: str, language: str = "en") -> dict[str, Any]:
        locale = LANGUAGE_LOCALES.get(language, "en-IN")
        if self.has_cloud_tts:
            raise NotImplementedError(
                f"Cloud TTS provider '{self.settings.voice_provider}' is configured with an API key "
                "but no SDK adapter is plugged in yet."
            )
        return {
            "provider": "mock",
            "locale": locale,
            "text": text,
            "audio_base64": None,
            "use_browser_tts": True,
            "note": "Running in mock/browser TTS mode; browser speechSynthesis speaks this response in the selected locale.",
        }
