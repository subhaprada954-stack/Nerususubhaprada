"""Voice adapter endpoints for the browser call simulator and future cloud STT/TTS."""

from __future__ import annotations

from dataclasses import asdict
from typing import Literal

from fastapi import APIRouter, File, Form, HTTPException, Request, UploadFile
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/voice", tags=["voice"])


class TTSRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=4000)
    language: Literal["en", "hi", "te"] = "en"


class VoiceTurnRequest(BaseModel):
    call_id: str = Field(..., min_length=1)
    transcript: str = Field(..., min_length=1, max_length=2000)


@router.get("/capabilities")
def get_capabilities(request: Request) -> dict:
    voice = request.app.state.voice
    return asdict(voice.capabilities())


@router.post("/stt")
async def speech_to_text(
    request: Request,
    audio: UploadFile = File(...),
    language: Literal["en", "hi", "te"] = Form("en"),
    transcript_hint: str | None = Form(None),
) -> dict:
    voice = request.app.state.voice
    data = await audio.read()
    try:
        return voice.transcribe(
            audio_bytes=data,
            content_type=audio.content_type or "audio/webm",
            language=language,
            transcript_hint=transcript_hint,
        )
    except NotImplementedError as exc:
        raise HTTPException(status_code=501, detail=str(exc)) from exc


@router.post("/tts")
def text_to_speech(payload: TTSRequest, request: Request) -> dict:
    voice = request.app.state.voice
    try:
        return voice.synthesize(text=payload.text, language=payload.language)
    except NotImplementedError as exc:
        raise HTTPException(status_code=501, detail=str(exc)) from exc


@router.post("/turn")
def voice_turn(payload: VoiceTurnRequest, request: Request) -> dict:
    """Process one spoken farmer turn and return reply + TTS synthesis metadata."""
    engine = request.app.state.engine
    voice = request.app.state.voice
    try:
        result = engine.handle_user_message(payload.call_id, payload.transcript, source="voice")
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    lang = result.get("language") or "en"
    tts_meta = voice.synthesize(text=result["reply"], language=lang)
    result["tts"] = tts_meta
    return result
