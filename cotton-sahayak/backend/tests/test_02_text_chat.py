"""Step 2 verification: Text chat 1-question-at-a-time flow, safety rules, and languages."""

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
        database_path=tmp_path / "test.db",
        upload_dir=tmp_path / "uploads",
        knowledge_base_path=kb_path,
        public_base_url="http://localhost:5173",
    )
    return TestClient(create_app(settings))


def test_full_english_conversation_flow(tmp_path: Path) -> None:
    client = _make_client(tmp_path)

    r = client.post("/api/chat/start", json={"channel": "web_chat"})
    assert r.status_code == 200
    data = r.json()
    call_id = data["call"]["id"]
    assert data["stage"] == "ask_language"

    answers = [
        ("English", "crop_stage"),
        ("Flowering stage", "affected_part"),
        ("Leaf", "symptoms"),
        ("White powdery coating on underside of lower leaves, grey mildew", "onset"),
        ("About 5 days ago", "field_spread"),
        ("Around 15 percent", "weather"),
        ("High humidity and morning dew", "recent_sprays"),
        ("None", "photo_offer"),
        ("skip", "diagnosed"),
    ]
    last = None
    for text, expected_stage in answers:
        resp = client.post("/api/chat/message", json={"call_id": call_id, "message": text})
        assert resp.status_code == 200
        last = resp.json()
        assert last["stage"] == expected_stage

    assert last is not None
    diag = last["diagnosis"]
    assert diag["predicted_id"] == "grey_mildew"
    assert diag["predicted_category"] == "disease"
    assert diag["confidence"] < 1.0
    assert diag["safe_treatment"]["needs_expert_review"] is True
    assert "safety" in last["reply"].lower()
    assert "not a certain diagnosis" in last["reply"].lower()
    assert "1800-180-1551" in last["reply"] or not diag["needs_escalation"]


def test_hindi_pest_and_escalation_flow(tmp_path: Path) -> None:
    client = _make_client(tmp_path)
    call_id = client.post("/api/chat/start", json={"channel": "web_chat"}).json()["call"]["id"]

    steps = [
        "हिंदी",
        "टिंडा बनने की अवस्था (boll stage)",
        "टिंडा और फूल",
        "फूल बंद हैं और टिंडे में छेद करके गुलाबी सुंडी बीज खा रही है",
        "एक हफ्ते पहले",
        "40 प्रतिशत खेत में",
        "गर्म और नमी वाला मौसम",
        "कुछ नहीं",
        "स्किप",
    ]
    last = None
    for text in steps:
        last = client.post("/api/chat/message", json={"call_id": call_id, "message": text}).json()

    assert last is not None
    diag = last["diagnosis"]
    assert diag["predicted_id"] == "pink_bollworm"
    assert diag["predicted_category"] == "pest"
    assert diag["needs_escalation"] is True
    assert "1800-180-1551" in last["reply"]
    assert "कीट" in last["reply"]
    assert "सुरक्षा" in last["reply"]


def test_telugu_leaf_curl_viral_escalation_flow(tmp_path: Path) -> None:
    client = _make_client(tmp_path)
    call_id = client.post("/api/chat/start", json={"channel": "web_chat"}).json()["call"]["id"]

    steps = [
        "తెలుగు",
        "పెరుగుదల దశ",
        "ఆకు",
        "ఆకు ముడుత మరియు ఈనెలు లావుగా ఉన్నాయి, తెల్లదోమ కనిపిస్తుంది",
        "నాలుగు రోజుల క్రితం",
        "20%",
        "ఎక్కువ ఎండ మరియు పొడిగా ఉంది",
        "లేదు",
        "స్కిప్",
    ]
    last = None
    for text in steps:
        last = client.post("/api/chat/message", json={"call_id": call_id, "message": text}).json()

    assert last is not None
    diag = last["diagnosis"]
    assert diag["predicted_id"] == "cotton_leaf_curl"
    assert diag["needs_escalation"] is True
    assert "1800-180-1551" in last["reply"]
    assert "భద్రతా" in last["reply"]


def test_kb_endpoints(tmp_path: Path) -> None:
    client = _make_client(tmp_path)
    res = client.get("/api/kb")
    assert res.status_code == 200
    entries = res.json()["entries"]
    assert len(entries) == 12
    assert sum(1 for e in entries if e["category"] == "pest") == 2

    detail = client.get("/api/kb/seed_rot?lang=en")
    assert detail.status_code == 200
    assert detail.json()["safe_treatment"]["needs_expert_review"] is True
