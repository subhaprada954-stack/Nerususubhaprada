"""Cotton Sahayak FastAPI application entry point."""

from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import Settings, get_settings
from app.conversation import ConversationEngine
from app.db import Database
from app.gemini_client import GeminiClient
from app.knowledge_base import KnowledgeBase
from app import telephony
from app.routes import calls, chat, kb, photos, voice
from app.voice import VoiceAdapter


def create_app(settings: Settings | None = None) -> FastAPI:
    cfg = settings or get_settings()
    cfg.upload_dir.mkdir(parents=True, exist_ok=True)
    cfg.database_path.parent.mkdir(parents=True, exist_ok=True)

    kb_store = KnowledgeBase(Path(cfg.knowledge_base_path))
    db_store = Database(Path(cfg.database_path))
    gemini = GeminiClient(cfg, kb_store)
    engine = ConversationEngine(cfg, db_store, kb_store, gemini)
    voice_adapter = VoiceAdapter(cfg)

    app = FastAPI(
        title="Cotton Sahayak API",
        description="Voice-first AI cotton disease & pest helpline prototype",
        version="1.0.0",
    )

    app.state.settings = cfg
    app.state.kb = kb_store
    app.state.db = db_store
    app.state.gemini = gemini
    app.state.engine = engine
    app.state.voice = voice_adapter

    app.add_middleware(
        CORSMiddleware,
        allow_origins=list(cfg.cors_origins) + ["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/api/health")
    def health() -> dict:
        return {
            "status": "ok",
            "mock_mode": cfg.mock_mode,
            "gemini_live": gemini.is_live,
            "voice_provider": cfg.voice_provider,
            "kb_entries": len(kb_store.entries),
            "kisan_call_centre": cfg.kisan_call_centre_number,
        }

    app.include_router(kb.router)
    app.include_router(chat.router)
    app.include_router(voice.router)
    app.include_router(photos.router)
    app.include_router(calls.router)
    app.include_router(telephony.router)
    return app


app = create_app()
