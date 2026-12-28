"""Application configuration loaded from environment / .env file."""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parents[2]
BACKEND_DIR = PROJECT_ROOT / "backend"
ENV_FILE = PROJECT_ROOT / ".env"

if ENV_FILE.exists():
    load_dotenv(ENV_FILE)
else:
    load_dotenv()


def _as_bool(value: str | None, default: bool = False) -> bool:
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def _resolve_path(raw: str, default: Path) -> Path:
    if not raw:
        return default
    candidate = Path(raw)
    return candidate if candidate.is_absolute() else PROJECT_ROOT / candidate


@dataclass(frozen=True)
class Settings:
    mock_mode: bool = field(default_factory=lambda: _as_bool(os.getenv("MOCK_MODE"), default=True) or not bool(os.getenv("GEMINI_API_KEY", "").strip()))
    gemini_api_key: str = field(default_factory=lambda: os.getenv("GEMINI_API_KEY", "").strip())
    gemini_model_chat: str = field(default_factory=lambda: os.getenv("GEMINI_MODEL_CHAT", "gemini-2.5-flash").strip())
    gemini_model_vision: str = field(default_factory=lambda: os.getenv("GEMINI_MODEL_VISION", "gemini-2.5-flash").strip())

    voice_provider: str = field(default_factory=lambda: os.getenv("VOICE_PROVIDER", "mock").strip().lower())
    stt_api_key: str = field(default_factory=lambda: os.getenv("STT_API_KEY", "").strip())
    tts_api_key: str = field(default_factory=lambda: os.getenv("TTS_API_KEY", "").strip())

    database_path: Path = field(
        default_factory=lambda: _resolve_path(
            os.getenv("DATABASE_PATH", ""),
            BACKEND_DIR / "data" / "cotton_sahayak.db",
        )
    )
    upload_dir: Path = field(
        default_factory=lambda: _resolve_path(
            os.getenv("UPLOAD_DIR", ""),
            BACKEND_DIR / "uploads",
        )
    )
    knowledge_base_path: Path = field(
        default_factory=lambda: _resolve_path(
            os.getenv("KNOWLEDGE_BASE_PATH", ""),
            BACKEND_DIR / "data" / "knowledge_base.json",
        )
    )
    max_upload_mb: int = field(default_factory=lambda: int(os.getenv("MAX_UPLOAD_MB", "8")))

    public_base_url: str = field(default_factory=lambda: os.getenv("PUBLIC_BASE_URL", "http://localhost:5173").rstrip("/"))
    cors_origins: tuple[str, ...] = field(
        default_factory=lambda: tuple(
            o.strip()
            for o in os.getenv("BACKEND_CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
            if o.strip()
        )
    )

    confidence_low_threshold: float = field(default_factory=lambda: float(os.getenv("CONFIDENCE_LOW_THRESHOLD", "0.55")))
    confidence_high_threshold: float = field(default_factory=lambda: float(os.getenv("CONFIDENCE_HIGH_THRESHOLD", "0.78")))
    field_spread_escalation_percent: int = field(default_factory=lambda: int(os.getenv("FIELD_SPREAD_ESCALATION_PERCENT", "30")))
    kisan_call_centre_number: str = field(default_factory=lambda: os.getenv("KISAN_CALL_CENTRE_NUMBER", "1800-180-1551").strip())

    telephony_enabled: bool = field(default_factory=lambda: _as_bool(os.getenv("TELEPHONY_ENABLED"), default=True))
    twilio_auth_token: str = field(default_factory=lambda: os.getenv("TWILIO_AUTH_TOKEN", "").strip())
    exotel_api_key: str = field(default_factory=lambda: os.getenv("EXOTEL_API_KEY", "").strip())


def get_settings() -> Settings:
    return Settings()
