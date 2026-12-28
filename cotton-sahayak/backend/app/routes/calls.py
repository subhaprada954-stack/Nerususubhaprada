"""Dashboard call history, detail, transcript, and summary statistics endpoints."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query, Request

router = APIRouter(prefix="/api/calls", tags=["calls"])


@router.get("")
def list_calls(
    request: Request,
    language: str | None = Query(None),
    escalated: bool | None = Query(None),
    status: str | None = Query(None),
    limit: int = Query(100, ge=1, le=500),
) -> dict:
    db = request.app.state.db
    calls = db.list_calls(
        language=language if language in ("en", "hi", "te") else None,
        escalated=escalated,
        status=status if status in ("active", "completed") else None,
        limit=limit,
    )
    return {"calls": calls}


@router.get("/stats")
def get_stats(request: Request) -> dict:
    db = request.app.state.db
    return db.get_dashboard_stats()


@router.get("/{call_id}")
def get_call_detail(call_id: str, request: Request) -> dict:
    db = request.app.state.db
    call = db.get_call(call_id)
    if call is None:
        raise HTTPException(status_code=404, detail=f"Call '{call_id}' not found.")
    messages = db.get_messages(call_id)
    photos = [
        {
            "id": p["id"],
            "call_id": p["call_id"],
            "filename": p["filename"],
            "content_type": p["content_type"],
            "url": f"/api/photos/file/{p['id']}",
            "analysis": p["analysis"],
            "created_at": p["created_at"],
        }
        for p in db.get_photos(call_id)
    ]
    return {
        "call": call,
        "messages": messages,
        "photos": photos,
    }
