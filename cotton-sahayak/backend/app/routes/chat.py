"""Text chat & call session endpoints."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/chat", tags=["chat"])


class StartCallRequest(BaseModel):
    channel: Literal["web_chat", "voice_sim", "twilio", "exotel"] = "web_chat"
    caller_number: str | None = None
    language: Literal["en", "hi", "te"] | None = None


class ChatMessageRequest(BaseModel):
    call_id: str = Field(..., min_length=1)
    message: str = Field(..., min_length=1, max_length=2000)
    source: Literal["text", "voice"] = "text"


@router.post("/start")
def start_call(payload: StartCallRequest, request: Request) -> dict:
    engine = request.app.state.engine
    return engine.start_call(
        channel=payload.channel,
        caller_number=payload.caller_number,
        preset_language=payload.language,
    )


@router.post("/message")
def send_message(payload: ChatMessageRequest, request: Request) -> dict:
    engine = request.app.state.engine
    try:
        return engine.handle_user_message(payload.call_id, payload.message, source=payload.source)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/{call_id}/end")
def end_call(call_id: str, request: Request) -> dict:
    engine = request.app.state.engine
    try:
        return {"call": engine.end_call(call_id)}
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
