"""Step 4 verification: Photo upload, validation, mock Gemini Vision analysis, and diagnosis merge."""

from __future__ import annotations

import io
from pathlib import Path

from fastapi.testclient import TestClient
from PIL import Image

from app.config import Settings
from app.main import create_app


def _make_client(tmp_path: Path) -> TestClient:
    kb_path = Path(__file__).resolve().parents[1] / "data" / "knowledge_base.json"
    settings = Settings(
        mock_mode=True,
        gemini_api_key="",
        database_path=tmp_path / "photo_test.db",
        upload_dir=tmp_path / "uploads",
        knowledge_base_path=kb_path,
    )
    return TestClient(create_app(settings))


def _png_bytes(color: tuple[int, int, int] = (70, 140, 70)) -> bytes:
    img = Image.new("RGB", (64, 64), color=color)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_photo_upload_updates_call_diagnosis(tmp_path: Path) -> None:
    client = _make_client(tmp_path)
    call_id = client.post("/api/chat/start", json={"channel": "voice_sim", "language": "en"}).json()["call"]["id"]
    for msg in (
        "flowering stage",
        "leaf",
        "spots on leaves",
        "3 days ago",
        "10%",
        "humid and cloudy",
        "none",
    ):
        client.post("/api/chat/message", json={"call_id": call_id, "message": msg})

    res = client.post(
        f"/api/photos/{call_id}",
        files={"file": ("alternaria_leaf_spot.png", _png_bytes(), "image/png")},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["photo"]["analysis"]["candidate_id"] == "alternaria_leaf_spot"
    assert body["diagnosis"]["predicted_id"] == "alternaria_leaf_spot"
    assert body["diagnosis"]["photo_used"] is True
    assert body["diagnosis"]["safe_treatment"]["needs_expert_review"] is True
    assert "safety" in body["reply"].lower()

    file_res = client.get(body["photo"]["url"])
    assert file_res.status_code == 200
    assert file_res.headers["content-type"] == "image/png"


def test_unclear_photo_triggers_escalation(tmp_path: Path) -> None:
    client = _make_client(tmp_path)
    call_id = client.post("/api/chat/start", json={"channel": "web_chat", "language": "en"}).json()["call"]["id"]
    res = client.post(
        f"/api/photos/{call_id}",
        files={"file": ("blurry_dark_leaf.png", _png_bytes((20, 20, 20)), "image/png")},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["photo"]["analysis"]["needs_expert_confirmation"] is True
    assert body["diagnosis"]["needs_escalation"] is True
    assert "1800-180-1551" in body["reply"]


def test_rejects_unsupported_file_type(tmp_path: Path) -> None:
    client = _make_client(tmp_path)
    call_id = client.post("/api/chat/start", json={"channel": "web_chat"}).json()["call"]["id"]
    res = client.post(
        f"/api/photos/{call_id}",
        files={"file": ("notes.txt", b"not an image", "text/plain")},
    )
    assert res.status_code == 400
