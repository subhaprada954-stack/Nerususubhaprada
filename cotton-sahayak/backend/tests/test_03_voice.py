"""Step 3 verification: Voice adapter capabilities, STT/TTS mock mode, and spoken turn flow."""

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
        voice_provider="mock",
        database_path=tmp_path / "voice_test.db",
        upload_dir=tmp_path / "uploads",
        knowledge_base_path=kb_path,
    )
    return TestClient(create_app(settings))


def test_voice_capabilities_list_all_three_languages(tmp_path: Path) -> None:
    client = _make_client(tmp_path)
    res = client.get("/api/voice/capabilities")
    assert res.status_code == 200
    data = res.json()
    codes = {lang["code"] for lang in data["supported_languages"]}
    assert codes == {"en", "hi", "te"}
    locales = {lang["locale"] for lang in data["supported_languages"]}
    assert locales == {"en-IN", "hi-IN", "te-IN"}
    assert data["browser_fallback_recommended"] is True


def test_voice_stt_and_tts_mock_endpoints(tmp_path: Path) -> None:
    client = _make_client(tmp_path)
    stt = client.post(
        "/api/voice/stt",
        data={"language": "te", "transcript_hint": "ఆకు ముడుత ఉంది"},
        files={"audio": ("sample.webm", b"fake-audio-bytes", "audio/webm")},
    )
    assert stt.status_code == 200
    assert stt.json()["locale"] == "te-IN"
    assert stt.json()["transcript"] == "ఆకు ముడుత ఉంది"

    tts = client.post("/api/voice/tts", json={"text": "नमस्ते किसान भाई", "language": "hi"})
    assert tts.status_code == 200
    assert tts.json()["locale"] == "hi-IN"
    assert tts.json()["use_browser_tts"] is True


def test_voice_turn_records_voice_source(tmp_path: Path) -> None:
    client = _make_client(tmp_path)
    call_id = client.post("/api/chat/start", json={"channel": "voice_sim"}).json()["call"]["id"]
    turn = client.post("/api/voice/turn", json={"call_id": call_id, "transcript": "Telugu"})
    assert turn.status_code == 200
    body = turn.json()
    assert body["language"] == "te"
    assert body["tts"]["locale"] == "te-IN"
    assert body["messages"][-1]["source"] == "voice"
