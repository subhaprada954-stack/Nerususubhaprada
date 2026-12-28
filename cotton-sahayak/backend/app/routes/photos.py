"""Photo upload and Gemini Vision (or mock) analysis endpoints."""

from __future__ import annotations

import uuid
from pathlib import Path

from fastapi import APIRouter, File, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse

router = APIRouter(prefix="/api/photos", tags=["photos"])

ALLOWED_CONTENT_TYPES = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}


@router.post("/{call_id}")
async def upload_photo(call_id: str, request: Request, file: UploadFile = File(...)) -> dict:
    settings = request.app.state.settings
    db = request.app.state.db
    gemini = request.app.state.gemini
    engine = request.app.state.engine

    call = db.get_call(call_id)
    if call is None:
        raise HTTPException(status_code=404, detail=f"Call '{call_id}' not found.")

    content_type = (file.content_type or "").lower().strip()
    if content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Please upload a JPEG, PNG, or WebP image.",
        )

    image_bytes = await file.read()
    max_bytes = settings.max_upload_mb * 1024 * 1024
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Uploaded image file is empty.")
    if len(image_bytes) > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"Image is too large. Maximum allowed size is {settings.max_upload_mb} MB.",
        )

    photo_id = uuid.uuid4().hex[:12]
    ext = ALLOWED_CONTENT_TYPES[content_type]
    safe_original = Path(file.filename or f"photo{ext}").name
    stored_path = Path(settings.upload_dir) / f"{call_id}_{photo_id}{ext}"
    stored_path.parent.mkdir(parents=True, exist_ok=True)
    stored_path.write_bytes(image_bytes)

    analysis = gemini.analyze_cotton_photo(
        image_bytes=image_bytes,
        content_type=content_type,
        filename=safe_original,
        context_slots=call["slots"],
        lang=call["language"] or "en",
    )

    photo_record = db.add_photo(
        photo_id=photo_id,
        call_id=call_id,
        filename=safe_original,
        content_type=content_type,
        file_path=str(stored_path),
        analysis=analysis,
    )

    updated = engine.refresh_diagnosis_with_photo(call_id)
    return {
        "photo": {
            "id": photo_record["id"],
            "call_id": call_id,
            "filename": safe_original,
            "content_type": content_type,
            "url": f"/api/photos/file/{photo_id}",
            "analysis": analysis,
            "created_at": photo_record["created_at"],
        },
        "call": updated["call"],
        "diagnosis": updated["diagnosis"],
        "reply": updated["reply"],
    }


@router.get("/call/{call_id}")
def list_call_photos(call_id: str, request: Request) -> dict:
    db = request.app.state.db
    if db.get_call(call_id) is None:
        raise HTTPException(status_code=404, detail=f"Call '{call_id}' not found.")
    photos = db.get_photos(call_id)
    return {
        "photos": [
            {
                "id": p["id"],
                "call_id": p["call_id"],
                "filename": p["filename"],
                "content_type": p["content_type"],
                "url": f"/api/photos/file/{p['id']}",
                "analysis": p["analysis"],
                "created_at": p["created_at"],
            }
            for p in photos
        ]
    }


@router.get("/file/{photo_id}")
def get_photo_file(photo_id: str, request: Request) -> FileResponse:
    db = request.app.state.db
    photo = db.get_photo(photo_id)
    if photo is None:
        raise HTTPException(status_code=404, detail="Photo not found.")
    file_path = Path(photo["file_path"])
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Stored photo file is missing.")
    return FileResponse(path=str(file_path), media_type=photo["content_type"])
