"""Step 6 verification: Isolated Twilio and Exotel telephony webhook endpoints."""

from __future__ import annotations

from pathlib import Path
from xml.etree import ElementTree as ET

from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app


def _make_client(tmp_path: Path) -> TestClient:
    kb_path = Path(__file__).resolve().parents[1] / "data" / "knowledge_base.json"
    settings = Settings(
        mock_mode=True,
        gemini_api_key="",
        database_path=tmp_path / "telephony_test.db",
        upload_dir=tmp_path / "uploads",
        knowledge_base_path=kb_path,
    )
    return TestClient(create_app(settings))


def test_twilio_twiml_voice_and_gather_flow(tmp_path: Path) -> None:
    client = _make_client(tmp_path)

    status = client.get("/telephony/status").json()
    assert status["telephony_enabled"] is True
    assert status["providers"]["twilio"]["incoming_webhook"] == "/telephony/twilio/voice"
    assert status["providers"]["exotel"]["incoming_webhook"] == "/telephony/exotel/call"

    start = client.post("/telephony/twilio/voice", data={"From": "+919876543210"})
    assert start.status_code == 200
    assert "application/xml" in start.headers["content-type"]
    root = ET.fromstring(start.text)
    assert root.tag == "Response"
    gather = root.find("Gather")
    assert gather is not None
    action_url = gather.attrib["action"]

    step1 = client.post(action_url, data={"Digits": "2"})  # Hindi
    assert step1.status_code == 200
    root1 = ET.fromstring(step1.text)
    say1 = root1.find(".//Say")
    assert say1 is not None and say1.attrib["language"] == "hi-IN"

    calls = client.get("/api/calls").json()["calls"]
    assert len(calls) == 1
    assert calls[0]["channel"] == "twilio"
    assert calls[0]["language"] == "hi"
    assert calls[0]["caller_number"] == "+919876543210"


def test_exotel_webhook_flow(tmp_path: Path) -> None:
    client = _make_client(tmp_path)
    start = client.post("/telephony/exotel/call", json={"From": "+919000011111"})
    assert start.status_code == 200
    root = ET.fromstring(start.text)
    assert root.tag == "CottonSahayakExotel"
    call_id = root.findtext("CallId")
    assert call_id

    turn = client.post("/telephony/exotel/gather", json={"call_id": call_id, "text": "Telugu"})
    assert turn.status_code == 200
    root2 = ET.fromstring(turn.text)
    assert root2.findtext("Language") == "te-IN"
    assert root2.findtext("Action") == "gather"
