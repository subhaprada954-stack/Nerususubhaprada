"""Knowledge base inspection and validated staff editing routes."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Body, HTTPException, Request

from app.knowledge_base import KnowledgeBaseError

router = APIRouter(prefix="/api/kb", tags=["knowledge_base"])


@router.get("")
def list_kb_entries(request: Request) -> dict:
    kb = request.app.state.kb
    return {
        "metadata": kb.metadata,
        "entries": kb.list_summary(),
    }


@router.get("/{entry_id}")
def get_kb_entry(entry_id: str, request: Request, lang: str = "en") -> dict:
    kb = request.app.state.kb
    entry = kb.get_entry(entry_id)
    if entry is None:
        raise HTTPException(status_code=404, detail=f"Knowledge base entry '{entry_id}' not found.")
    use_lang = lang if lang in ("en", "hi", "te") else "en"
    return {
        "entry": entry,
        "image_url": kb.image_url_for(entry_id),
        "action_steps": kb.action_steps_for(entry, use_lang),
        "safety_pictograms": kb.safety_pictograms(use_lang),
        "safe_treatment": kb.safe_treatment_payload(entry, use_lang),
    }


@router.put("/{entry_id}")
def update_kb_entry(entry_id: str, request: Request, payload: dict[str, Any] = Body(...)) -> dict:
    kb = request.app.state.kb
    try:
        updated = kb.update_entry(entry_id, payload)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except KnowledgeBaseError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {
        "entry": updated,
        "safe_treatment": kb.safe_treatment_payload(updated, "en"),
    }
