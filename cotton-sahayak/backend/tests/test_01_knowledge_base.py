"""Step 1 verification: Knowledge base structure, matching, and safety rules."""

from __future__ import annotations

import copy
import json
from pathlib import Path

import pytest

from app.knowledge_base import (
    REQUIRED_DISEASE_IDS,
    REQUIRED_PEST_IDS,
    KnowledgeBase,
    KnowledgeBaseError,
)

KB_PATH = Path(__file__).resolve().parents[1] / "data" / "knowledge_base.json"


def test_kb_loads_all_required_diseases_and_pests() -> None:
    kb = KnowledgeBase(KB_PATH)
    assert len(kb.entries) == 12
    disease_ids = {e["id"] for e in kb.entries if e["category"] == "disease"}
    pest_ids = {e["id"] for e in kb.entries if e["category"] == "pest"}
    assert set(REQUIRED_DISEASE_IDS).issubset(disease_ids)
    assert set(REQUIRED_PEST_IDS) == pest_ids


def test_unverified_entries_never_expose_dosages() -> None:
    kb = KnowledgeBase(KB_PATH)
    for entry in kb.entries:
        for lang in ("en", "hi", "te"):
            payload = kb.safe_treatment_payload(entry, lang)
            assert payload["needs_expert_review"] is True
            assert payload["verified_chemical_options"] == []
            assert payload["unverified_options_suppressed"]
            for suppressed in payload["unverified_options_suppressed"]:
                assert suppressed["dosage"] is None
                assert suppressed["verification_status"] == "needs expert review"
                assert suppressed["do_not_read_dosage"] is True
            assert payload["pesticide_safety_note"]
            assert payload["review_disclaimer"]


def test_validation_rejects_unverified_entry_without_dosage_block() -> None:
    raw = json.loads(KB_PATH.read_text(encoding="utf-8"))
    bad = copy.deepcopy(raw)
    bad["entries"][0]["treatment"]["chemical_options"][0]["do_not_read_dosage"] = False
    with pytest.raises(KnowledgeBaseError):
        KnowledgeBase.validate(bad)


def test_validation_requires_pest_category_label() -> None:
    raw = json.loads(KB_PATH.read_text(encoding="utf-8"))
    bad = copy.deepcopy(raw)
    for e in bad["entries"]:
        if e["id"] == "pink_bollworm":
            e["category"] = "disease"
    with pytest.raises(KnowledgeBaseError):
        KnowledgeBase.validate(bad)


def test_matching_ranks_expected_diseases_and_pests() -> None:
    kb = KnowledgeBase(KB_PATH)

    damping = kb.match(
        crop_stage="seedling",
        affected_part="seedling stem",
        symptoms="young seedlings collapsing with water soaked stem right at soil line",
        weather="excess rain and waterlogging",
        field_spread="15%",
    )
    assert damping[0].entry["id"] == "damping_off"
    assert damping[0].confidence < 1.0
    assert damping[0].needs_escalation is True  # high severity

    pbw = kb.match(
        crop_stage="boll development",
        affected_part="boll",
        symptoms="rosette flower and hole in boll with pink worm inside seeds",
        weather="warm post monsoon",
        field_spread="10%",
    )
    assert pbw[0].entry["id"] == "pink_bollworm"
    assert pbw[0].entry["category"] == "pest"

    grey = kb.match(
        crop_stage="flowering",
        affected_part="leaf",
        symptoms="white powdery coating on underside of lower leaves, grey mildew dahiya",
        weather="high humidity morning dew",
        field_spread="40%",
    )
    assert grey[0].entry["id"] == "grey_mildew"
    assert grey[0].needs_escalation is True
    assert any("wide_field_spread" in r for r in grey[0].escalation_reasons)

    vague = kb.match(
        crop_stage="",
        affected_part="",
        symptoms="crop looks a bit tired",
        weather="",
        field_spread="5%",
    )
    assert vague[0].confidence_label == "low"
    assert vague[0].needs_escalation is True
