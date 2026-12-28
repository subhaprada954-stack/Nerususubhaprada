"""Gemini API client for conversation phrasing and vision analysis, with deterministic mock mode."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from app.config import Settings
from app.knowledge_base import KnowledgeBase

DOSAGE_PATTERN = re.compile(
    r"\b\d+(?:\.\d+)?\s*(?:ml|g|gm|gram|grams|kg|mg|l|litre|liter|cc|tbsp|tsp)\b",
    re.IGNORECASE,
)


class GeminiClient:
    """Thin wrapper around google-genai with strict safety guardrails and mock fallback."""

    def __init__(self, settings: Settings, kb: KnowledgeBase) -> None:
        self.settings = settings
        self.kb = kb
        self._client: Any = None
        if not settings.mock_mode and settings.gemini_api_key:
            try:
                from google import genai  # type: ignore

                self._client = genai.Client(api_key=settings.gemini_api_key)
            except Exception:
                self._client = None

    @property
    def is_live(self) -> bool:
        return self._client is not None and not self.settings.mock_mode

    def phrase_diagnosis(
        self,
        *,
        lang: str,
        spoken_fallback: str,
        entry_name: str,
        category: str,
        confidence_label: str,
        confidence_pct: int,
        safe_treatment: dict[str, Any],
        needs_escalation: bool,
        kisan_number: str,
    ) -> str:
        """Optionally polish spoken wording via Gemini while strictly preventing invented dosages."""
        if not self.is_live:
            return spoken_fallback

        lang_name = {"en": "English", "hi": "Hindi", "te": "Telugu"}.get(lang, "English")
        allowed_facts = {
            "language": lang_name,
            "likely_condition": entry_name,
            "category": category,
            "confidence_label": confidence_label,
            "confidence_percent": confidence_pct,
            "immediate_action": safe_treatment["immediate_action"],
            "cultural_and_biological_treatment": safe_treatment["cultural_and_biological"],
            "prevention": safe_treatment["prevention"],
            "needs_expert_review": safe_treatment["needs_expert_review"],
            "review_disclaimer": safe_treatment["review_disclaimer"],
            "pesticide_safety_note": safe_treatment["pesticide_safety_note"],
            "needs_escalation": needs_escalation,
            "kisan_call_centre": kisan_number,
        }
        system_prompt = (
            f"You are Cotton Sahayak, a warm, calm voice helpline assistant for cotton farmers speaking {lang_name}. "
            "Rewrite ONLY the provided facts into clear, simple, spoken sentences suitable for reading aloud on a phone call.\n"
            "STRICT RULES:\n"
            "1. Use ONLY the facts provided. Do NOT add any chemical names, brand names, or dosages.\n"
            "2. Do NOT claim the diagnosis is certain — say 'likely' / 'possible' and mention the confidence level.\n"
            "3. Clearly mention whether it is a disease or a pest.\n"
            "4. If needs_expert_review is true, include the review disclaimer verbatim in spirit and never give dosages.\n"
            "5. Always include the basic pesticide safety advice.\n"
            "6. If needs_escalation is true, clearly refer the farmer to a local agriculture officer and the Kisan Call Centre "
            f"number ({kisan_number}).\n"
            "7. Keep output concise, warm, plain text (no markdown bullets or asterisks)."
        )
        try:
            response = self._client.models.generate_content(
                model=self.settings.gemini_model_chat,
                contents=f"{system_prompt}\n\nFACTS:\n{json.dumps(allowed_facts, ensure_ascii=False)}",
            )
            text = (getattr(response, "text", "") or "").strip()
            if not text:
                return spoken_fallback
            # Hard safety guard: never allow any unverified dosage numbers to slip through.
            if safe_treatment["needs_expert_review"] and DOSAGE_PATTERN.search(text):
                return spoken_fallback
            if needs_escalation and kisan_number.replace("-", "") not in text.replace("-", ""):
                return f"{text}\n\n{self._escalation_line(lang, kisan_number)}"
            return text
        except Exception:
            return spoken_fallback

    @staticmethod
    def _escalation_line(lang: str, number: str) -> str:
        if lang == "hi":
            return f"कृपया स्थानीय कृषि अधिकारी या किसान कॉल सेंटर ({number}) से संपर्क करें।"
        if lang == "te":
            return f"దయచేసి స్థానిక వ్యవసాయ అధికారి లేదా కిసాన్ కాల్ సెంటర్ ({number}) ను సంప్రదించండి."
        return f"Please contact your local agriculture officer or the Kisan Call Centre at {number}."

    def analyze_cotton_photo(
        self,
        *,
        image_bytes: bytes,
        content_type: str,
        filename: str,
        context_slots: dict[str, str],
        lang: str = "en",
    ) -> dict[str, Any]:
        """Analyze an uploaded cotton photo with Gemini Vision or deterministic mock analysis."""
        if self.is_live:
            try:
                from google.genai import types  # type: ignore

                catalog = [
                    {
                        "id": e["id"],
                        "category": e["category"],
                        "name_en": e["name"]["en"],
                        "affected_parts": e["affected_parts"],
                        "symptoms_en": e["symptoms"]["en"],
                    }
                    for e in self.kb.entries
                ]
                prompt = (
                    "You are analyzing a cotton crop photo for a farmer helpline. "
                    "Match ONLY against these allowed knowledge base entries (do NOT invent diseases or chemicals):\n"
                    f"{json.dumps(catalog, ensure_ascii=False)}\n\n"
                    f"Farmer call context: {json.dumps(context_slots, ensure_ascii=False)}\n"
                    "Respond with STRICT JSON only (no markdown fences) with keys:\n"
                    '{"candidate_id": "<id from list or null>", "confidence": 0.0-0.88, '
                    '"image_quality": "good|fair|poor", "observed_features": ["..."], '
                    '"summary": "short hedged visual observation without claiming certainty or dosages"}'
                )
                response = self._client.models.generate_content(
                    model=self.settings.gemini_model_vision,
                    contents=[
                        types.Part.from_bytes(data=image_bytes, mime_type=content_type),
                        prompt,
                    ],
                )
                raw_text = (getattr(response, "text", "") or "").strip()
                cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw_text, flags=re.IGNORECASE).strip()
                parsed = json.loads(cleaned)
                cand_id = parsed.get("candidate_id")
                if cand_id not in self.kb.by_id:
                    cand_id = None
                conf = float(parsed.get("confidence", 0.35))
                conf = round(max(0.05, min(0.88, conf)), 2)
                entry = self.kb.get_entry(cand_id) if cand_id else None
                return {
                    "mode": "gemini_vision",
                    "model": self.settings.gemini_model_vision,
                    "candidate_id": cand_id,
                    "candidate_name": entry["name"].get(lang, entry["name"]["en"]) if entry else None,
                    "candidate_category": entry["category"] if entry else None,
                    "confidence": conf,
                    "image_quality": parsed.get("image_quality", "fair"),
                    "observed_features": list(parsed.get("observed_features", []))[:5],
                    "summary": str(parsed.get("summary", ""))[:500],
                    "needs_expert_confirmation": conf < self.settings.confidence_low_threshold or cand_id is None,
                }
            except Exception as exc:
                mock = self._mock_photo_analysis(filename=filename, context_slots=context_slots, lang=lang)
                mock["fallback_reason"] = f"vision_api_unavailable:{type(exc).__name__}"
                return mock

        return self._mock_photo_analysis(filename=filename, context_slots=context_slots, lang=lang)

    def _mock_photo_analysis(
        self,
        *,
        filename: str,
        context_slots: dict[str, str],
        lang: str,
    ) -> dict[str, Any]:
        """Deterministic offline photo analyzer for demo/testing without API keys."""
        lower_name = Path(filename).stem.lower().replace("-", " ").replace("_", " ")

        # Explicit unclear/blurry test hint
        if any(w in lower_name for w in ("blur", "dark", "unclear", "unknown", "random")):
            return {
                "mode": "mock_vision",
                "model": "mock-vision-v1",
                "candidate_id": None,
                "candidate_name": None,
                "candidate_category": None,
                "confidence": 0.28,
                "image_quality": "poor",
                "observed_features": ["Low clarity / insufficient visual detail in photo"],
                "summary": self._localized_unclear_summary(lang),
                "needs_expert_confirmation": True,
            }

        keyword_hints = {
            "seed_rot": ("seed rot", "rotten seed", "seed"),
            "damping_off": ("damping", "collapse", "seedling stem"),
            "seedling_blight": ("seedling blight", "cotyledon"),
            "bacterial_blight": ("bacterial", "angular", "black arm"),
            "fusarium_wilt": ("fusarium", "wilt"),
            "verticillium_wilt": ("verticillium", "mottled", "tiger"),
            "root_rot": ("root rot", "root", "charcoal"),
            "grey_mildew": ("grey mildew", "gray mildew", "mildew", "dahiya", "powder"),
            "alternaria_leaf_spot": ("alternaria", "concentric", "target", "leaf spot"),
            "cotton_leaf_curl": ("leaf curl", "curl", "clcud", "enation"),
            "pink_bollworm": ("pink bollworm", "bollworm", "boll", "rosette", "worm"),
            "sucking_pests": ("sucking", "aphid", "jassid", "thrip", "whitefly", "honeydew"),
        }

        chosen_id: str | None = None
        chosen_conf = 0.0
        for entry_id, terms in keyword_hints.items():
            if any(term in lower_name for term in terms):
                chosen_id = entry_id
                chosen_conf = 0.74
                break

        if not chosen_id:
            # Use call intake context if filename is generic (e.g., IMG_1234.jpg)
            matches = self.kb.match(
                crop_stage=context_slots.get("crop_stage", ""),
                affected_part=context_slots.get("affected_part", ""),
                symptoms=context_slots.get("symptoms", ""),
                weather=context_slots.get("weather", ""),
                field_spread=context_slots.get("field_spread", ""),
                low_threshold=self.settings.confidence_low_threshold,
                high_threshold=self.settings.confidence_high_threshold,
                spread_escalation_percent=self.settings.field_spread_escalation_percent,
            )
            if matches and matches[0].confidence >= 0.4:
                chosen_id = matches[0].entry["id"]
                chosen_conf = round(min(0.76, max(0.48, matches[0].confidence + 0.05)), 2)

        if not chosen_id:
            return {
                "mode": "mock_vision",
                "model": "mock-vision-v1",
                "candidate_id": None,
                "candidate_name": None,
                "candidate_category": None,
                "confidence": 0.35,
                "image_quality": "fair",
                "observed_features": ["Could not clearly distinguish a single cotton condition in mock mode"],
                "summary": self._localized_unclear_summary(lang),
                "needs_expert_confirmation": True,
            }

        entry = self.kb.get_entry(chosen_id)
        assert entry is not None
        name_local = entry["name"].get(lang, entry["name"]["en"])
        features = [
            f"Affected part aligns with: {', '.join(entry['affected_parts'][:2])}",
            entry["symptoms"]["en"].split(".")[0],
        ]
        summary_map = {
            "en": f"Visual review (mock mode) looks consistent with possible {name_local} ({entry['category']}), but cannot confirm with certainty.",
            "hi": f"फोटो समीक्षा (मॉक मोड) में संभावित {name_local} ({'कीट' if entry['category']=='pest' else 'रोग'}) के लक्षण दिख रहे हैं, लेकिन निश्चित पुष्टि नहीं की जा सकती।",
            "te": f"ఫోటో పరిశీలన (మాక్ మోడ్) ప్రకారం ఇది {name_local} ({'పురుగు' if entry['category']=='pest' else 'తెగులు'}) కావచ్చు, కానీ ఖచ్చితంగా నిర్ధారించలేము.",
        }
        return {
            "mode": "mock_vision",
            "model": "mock-vision-v1",
            "candidate_id": chosen_id,
            "candidate_name": name_local,
            "candidate_category": entry["category"],
            "confidence": chosen_conf,
            "image_quality": "good",
            "observed_features": features,
            "summary": summary_map.get(lang, summary_map["en"]),
            "needs_expert_confirmation": chosen_conf < self.settings.confidence_low_threshold,
        }

    @staticmethod
    def _localized_unclear_summary(lang: str) -> str:
        if lang == "hi":
            return "फोटो स्पष्ट नहीं है या लक्षण साफ नहीं दिख रहे। कृपया अच्छी रोशनी में प्रभावित पत्ती, तने या टिंडे की नजदीकी फोटो दोबारा भेजें, या कृषि अधिकारी से जांच कराएं।"
        if lang == "te":
            return "ఫోటో స్పష్టంగా లేదు లేదా లక్షణాలు సరిగ్గా కనిపించడం లేదు. దయచేసి మంచి వెలుతురులో దెబ్బతిన్న ఆకు, కాండం లేదా కాయను దగ్గరగా ఫోటో తీసి పంపండి లేదా వ్యవసాయ అధికారిని సంప్రదించండి."
        return "The photo is unclear or does not show enough detail to identify a likely cotton condition. Please take a closer photo in daylight or consult a local agriculture officer."
