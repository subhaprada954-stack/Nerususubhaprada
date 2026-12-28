"""Step 5 verification: Dashboard call history, filters, transcripts, and stats."""

from __future__ import annotations

from pathlib import Path

from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app


def _make_client(tmp_path: Path) -> TestClient:
    kb_path = Path(__file__).resolve().parents[1] / "data" / "knowledge_base.json"
    settings = Settings(
        mock_mode=True,
        gemini_api_key="",
        database_path=tmp_path / "dash_test.db",
        upload_dir=tmp_path / "uploads",
        knowledge_base_path=kb_path,
    )
    return TestClient(create_app(settings))


def test_dashboard_lists_filters_and_shows_transcript(tmp_path: Path) -> None:
    client = _make_client(tmp_path)

    # Call 1: English grey mildew (low spread, medium severity -> not escalated)
    c1 = client.post("/api/chat/start", json={"channel": "voice_sim"}).json()["call"]["id"]
    for msg in (
        "English",
        "flowering",
        "leaf",
        "white powdery coating underside of leaves grey mildew dahiya",
        "4 days ago",
        "10%",
        "humid morning dew",
        "none",
        "skip",
    ):
        client.post("/api/chat/message", json={"call_id": c1, "message": msg})
    client.post(f"/api/chat/{c1}/end")

    # Call 2: Telugu leaf curl (high severity -> escalated)
    c2 = client.post("/api/chat/start", json={"channel": "voice_sim"}).json()["call"]["id"]
    for msg in (
        "Telugu",
        "vegetative",
        "leaf",
        "ఆకు ముడుత మరియు తెల్లదోమ",
        "5 days ago",
        "35%",
        "dry and hot",
        "none",
        "skip",
    ):
        client.post("/api/chat/message", json={"call_id": c2, "message": msg})

    all_calls = client.get("/api/calls").json()["calls"]
    assert len(all_calls) == 2

    te_calls = client.get("/api/calls?language=te").json()["calls"]
    assert len(te_calls) == 1
    assert te_calls[0]["id"] == c2
    assert te_calls[0]["needs_escalation"] is True

    detail = client.get(f"/api/calls/{c1}").json()
    assert detail["call"]["predicted_id"] == "grey_mildew"
    assert detail["call"]["status"] == "completed"
    assert len(detail["messages"]) >= 10

    stats = client.get("/api/calls/stats").json()
    assert stats["total_calls"] == 2
    assert stats["completed_calls"] == 1
    assert stats["escalated_calls"] == 1
    assert stats["calls_by_language"]["en"] == 1
    assert stats["calls_by_language"]["te"] == 1
