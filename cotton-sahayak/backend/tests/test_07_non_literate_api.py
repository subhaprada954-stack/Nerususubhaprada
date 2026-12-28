"""Step 2 verification: Non-literate UI metadata, urgency, step cards, and validated KB edits."""

from __future__ import annotations

import shutil
from pathlib import Path

from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app


def _make_client(tmp_path: Path) -> TestClient:
    src_kb = Path(__file__).resolve().parents[1] / "data" / "knowledge_base.json"
    kb_copy = tmp_path / "knowledge_base.json"
    shutil.copy2(src_kb, kb_copy)
    settings = Settings(
        mock_mode=True,
        gemini_api_key="",
        database_path=tmp_path / "nl_test.db",
        upload_dir=tmp_path / "uploads",
        knowledge_base_path=kb_copy,
    )
    return TestClient(create_app(settings))


def test_question_ui_metadata_guides_picture_buttons(tmp_path: Path) -> None:
    client = _make_client(tmp_path)
    start = client.post("/api/chat/start", json={"channel": "voice_sim"}).json()
    assert start["question_ui"]["type"] == "language"
    assert [o["value"] for o in start["question_ui"]["options"]] == ["te", "hi", "en"]

    call_id = start["call"]["id"]
    after_lang = client.post("/api/chat/message", json={"call_id": call_id, "message": "te"}).json()
    assert after_lang["stage"] == "crop_stage"
    assert after_lang["question_ui"]["type"] == "stages"

    after_stage = client.post("/api/chat/message", json={"call_id": call_id, "message": "seedling"}).json()
    assert after_stage["stage"] == "affected_part"
    assert after_stage["question_ui"]["type"] == "parts"
    assert {o["value"] for o in after_stage["question_ui"]["options"]} == {
        "leaf", "stem", "root", "boll", "seed", "seedling"
    }

    for msg in ("leaf", "spots", "3 days ago", "10%", "rain"):
        r = client.post("/api/chat/message", json={"call_id": call_id, "message": msg}).json()

    assert r["stage"] == "recent_sprays"
    assert r["question_ui"]["type"] == "yes_no"
    assert {o["icon"] for o in r["question_ui"]["options"]} == {"yes", "no"}


def test_diagnosis_includes_urgency_steps_image_and_safety_pictograms(tmp_path: Path) -> None:
    client = _make_client(tmp_path)
    call_id = client.post("/api/chat/start", json={"channel": "voice_sim", "language": "en"}).json()["call"]["id"]
    for msg in ("boll", "boll", "rosette flower and pink worm inside boll", "5 days ago", "35%", "warm", "no", "skip"):
        last = client.post("/api/chat/message", json={"call_id": call_id, "message": msg}).json()

    diag = last["diagnosis"]
    assert diag["predicted_id"] == "pink_bollworm"
    assert diag["predicted_category"] == "pest"
    assert diag["urgency"] == "red"
    assert diag["urgency_label"]
    assert diag["certainty_simple"]
    assert diag["image_url"].startswith("/images/conditions/pink_bollworm.")
    assert len(diag["action_steps"]) >= 2
    assert len(diag["safety_pictograms"]) == 6
    assert diag["safe_treatment"]["needs_expert_review"] is True


def test_kb_put_validates_and_blocks_unsafe_dosages(tmp_path: Path) -> None:
    client = _make_client(tmp_path)
    # Trying to pass unverified chemical option with do_not_read_dosage=False is sanitized to blocked.
    res = client.put(
        "/api/kb/seed_rot",
        json={
            "urgency": "yellow",
            "chemical_options": [
                {
                    "label": "Test unverified",
                    "active_ingredient": "FakeChem",
                    "dosage": "50 ml per litre",
                    "verification_status": "needs expert review",
                    "do_not_read_dosage": False,
                }
            ],
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["safe_treatment"]["verified_chemical_options"] == []
    assert body["safe_treatment"]["needs_expert_review"] is True
    assert body["safe_treatment"]["unverified_options_suppressed"][0]["dosage"] is None

    # Invalid urgency rejected
    bad = client.put("/api/kb/seed_rot", json={"urgency": "purple"})
    assert bad.status_code == 400
