"""Stateful one-question-at-a-time conversation engine for Cotton Sahayak."""

from __future__ import annotations

import uuid
from typing import Any

from app.config import Settings
from app.db import Database
from app.gemini_client import GeminiClient
from app.knowledge_base import (
    KnowledgeBase,
    MatchResult,
    certainty_simple,
    urgency_for_entry,
    urgency_label,
)

STAGE_ORDER = [
    "ask_language",
    "crop_stage",
    "affected_part",
    "symptoms",
    "onset",
    "field_spread",
    "weather",
    "recent_sprays",
    "photo_offer",
    "diagnosed",
]

PROMPTS: dict[str, dict[str, str]] = {
    "greeting": {
        "en": (
            "Namaste! Welcome to Cotton Sahayak, your cotton crop helpline. "
            "Which language would you prefer: Telugu, Hindi, or English?"
        ),
        "hi": (
            "नमस्ते! कॉटन सहायक में आपका स्वागत है। "
            "कृपया भाषा चुनें: तेलुगु, हिंदी या अंग्रेज़ी?"
        ),
        "te": (
            "నమస్కారం! కాటన్ సహాయక్ పత్తి పంట సహాయ కేంద్రానికి స్వాగతం. "
            "దయచేసి భాషను ఎంచుకోండి: తెలుగు, హిందీ లేదా ఇంగ్లీష్?"
        ),
    },
    "crop_stage": {
        "en": "Thank you. What stage is your cotton crop in right now? For example: seed/sowing, seedling, vegetative, flowering, or boll stage.",
        "hi": "धन्यवाद। आपकी कपास की फसल अभी किस अवस्था में है? जैसे: बीज/बुवाई, छोटा पौधा (सीडलिंग), बढ़वार, फूल, या टिंडा बनने की अवस्था।",
        "te": "ధన్యవాదాలు. మీ పత్తి పంట ప్రస్తుతం ఏ దశలో ఉంది? ఉదాహరణకు: విత్తన/నాటు, మొలక, పెరుగుదల, పూత లేదా కాయ దశ.",
    },
    "affected_part": {
        "en": "Which part of the plant is affected? Seed, seedling, leaf, stem, root, or boll?",
        "hi": "पौधे का कौन सा हिस्सा प्रभावित है? बीज, छोटा पौधा, पत्ती, तना, जड़, या टिंडा?",
        "te": "మొక్కలో ఏ భాగం దెబ్బతింది? విత్తనం, మొలక, ఆకు, కాండం, వేరు లేదా కాయ?",
    },
    "symptoms": {
        "en": "Please describe what you see on the affected part in simple words — for example spots, curling, wilting, white powder, rotting, or small insects.",
        "hi": "प्रभावित हिस्से पर क्या दिखाई दे रहा है? आसान शब्दों में बताएं — जैसे धब्बे, पत्तियां मुड़ना, मुरझाना, सफेद पाउडर, सड़न, या छोटे कीड़े।",
        "te": "దెబ్బతిన్న భాగంపై ఏమి కనిపిస్తుందో సులభంగా చెప్పండి — ఉదాహరణకు మచ్చలు, ఆకు ముడుత, వడలు, తెల్లని పొడి, కుళ్ళు లేదా చిన్న పురుగులు.",
    },
    "onset": {
        "en": "When did you first notice these symptoms?",
        "hi": "आपको ये लक्षण पहली बार कब दिखाई दिए?",
        "te": "ఈ లక్షణాలను మీరు మొదటిసారి ఎప్పుడు గమనించారు?",
    },
    "field_spread": {
        "en": "Roughly how much of your field is affected — for example a few plants, about 10 percent, or more than 30 percent?",
        "hi": "अंदाजन खेत का कितना हिस्सा प्रभावित है — जैसे कुछ पौधे, लगभग 10 प्रतिशत, या 30 प्रतिशत से ज्यादा?",
        "te": "సుమారు మీ పొలంలో ఎంత భాగం దెబ్బతింది — ఉదాహరణకు కొన్ని మొక్కలా, సుమారు 10 శాతమా, లేదా 30 శాతం కంటే ఎక్కువా?",
    },
    "weather": {
        "en": "How has the weather been over the past week? For example rainy, humid, cloudy, very hot, or dry.",
        "hi": "पिछले एक हफ्ते से मौसम कैसा रहा है? जैसे बारिश, नमी, बादल, तेज गर्मी, या सूखा।",
        "te": "గత వారం రోజులుగా వాతావరణం ఎలా ఉంది? ఉదాహరణకు వర్షం, తేమ, మబ్బులు, అధిక ఎండ లేదా పొడిగా.",
    },
    "recent_sprays": {
        "en": "Have you sprayed any medicine or fertilizer recently? If yes, please share what you used, or say none.",
        "hi": "क्या आपने हाल ही में कोई दवा या खाद डाली है? यदि हां तो बताएं, या 'नहीं' कहें।",
        "te": "మీరు ఇటీవల ఏదైనా మందు పిచికారీ చేశారా లేదా ఎరువు వేశారా? అవునైతే చెప్పండి, లేకపోతే 'లేదు' అని చెప్పండి.",
    },
    "photo_offer": {
        "en": "If you can, please upload a clear photo using this link: {photo_link}. Say 'done' after uploading, or say 'skip' to get my assessment right now.",
        "hi": "यदि संभव हो, तो इस लिंक पर एक साफ फोटो भेजें: {photo_link}। फोटो अपलोड करने के बाद 'हो गया' कहें, या अभी सलाह पाने के लिए 'स्किप' कहें।",
        "te": "సాధ్యమైతే ఈ లింక్ ద్వారా స్పష్టమైన ఫోటో పంపండి: {photo_link}. ఫోటో పంపిన తర్వాత 'అయింది' అని చెప్పండి, లేదా ఇప్పుడే సలహా కోసం 'స్కిప్' అని చెప్పండి.",
    },
    "follow_up_hint": {
        "en": "You can upload a photo at {photo_link} to refine this check, ask me to repeat the advice, or say 'new' to start another call.",
        "hi": "जांच बेहतर करने के लिए आप {photo_link} पर फोटो भेज सकते हैं, सलाह दोबारा सुनने के लिए 'दोहराएं' कहें, या नई कॉल के लिए 'नया' कहें।",
        "te": "పరిశీలనను మెరుగుపరచడానికి {photo_link} లో ఫోటో పంపవచ్చు, సలహా మళ్లీ వినడానికి 'మళ్ళీ చెప్పు' అనండి, లేదా కొత్త కాల్ కోసం 'కొత్తది' అనండి.",
    },
    "language_retry": {
        "en": "Sorry, I did not catch your language. Please say Telugu, Hindi, or English (or press 1 for Telugu, 2 for Hindi, 3 for English).",
        "hi": "माफ कीजिए, भाषा समझ नहीं आई। कृपया तेलुगु, हिंदी या अंग्रेज़ी कहें (1 तेलुगु, 2 हिंदी, 3 अंग्रेज़ी)।",
        "te": "క్షమించండి, భాష అర్థం కాలేదు. దయచేసి తెలుగు, హిందీ లేదా ఇంగ్లీష్ అని చెప్పండి (1 తెలుగు, 2 హిందీ, 3 ఇంగ్లీష్).",
    },
}


def detect_language(text: str) -> str | None:
    lower = (text or "").strip().lower()
    if lower in {"1", "te", "telugu"} or any(w in lower for w in ("telugu", "తెలుగు", "तेलुगु")):
        return "te"
    if lower in {"2", "hi", "hindi"} or any(w in lower for w in ("hindi", "हिन्दी", "हिंदी", "హిందీ")):
        return "hi"
    if lower in {"3", "en", "english"} or any(w in lower for w in ("english", "అంగ్ల", "ఇంగ్లీష్", "अंग्रेजी", "अंग्रेज़ी")):
        return "en"
    # Script detection fallback
    if any("\u0c00" <= ch <= "\u0c7f" for ch in text):
        return "te"
    if any("\u0900" <= ch <= "\u097f" for ch in text):
        return "hi"
    return None


def _is_skip(text: str) -> bool:
    lower = (text or "").strip().lower()
    return any(w in lower for w in ("skip", "no photo", "no", "continue", "स्किप", "नहीं", "आगे", "స్కిప్", "లేదు", "వద్దు"))


def _is_repeat(text: str) -> bool:
    lower = (text or "").strip().lower()
    return any(w in lower for w in ("repeat", "again", "दोहरा", "फिर से", "మళ్ళీ", "మళ్లీ"))


def _confidence_label_local(label: str, lang: str) -> str:
    table = {
        "en": {"low": "Low", "medium": "Medium", "high": "High"},
        "hi": {"low": "कम (Low)", "medium": "मध्यम (Medium)", "high": "उच्च (High)"},
        "te": {"low": "తక్కువ (Low)", "medium": "మధ్యస్థం (Medium)", "high": "అధికం (High)"},
    }
    return table.get(lang, table["en"]).get(label, label)


def _category_local(category: str, lang: str) -> str:
    if category == "pest":
        return {"en": "pest", "hi": "कीट", "te": "పురుగు (పెస్ట్)"}.get(lang, "pest")
    return {"en": "disease", "hi": "रोग", "te": "తెగులు"}.get(lang, "disease")


def _part_image_url(part_name: str) -> str:
    """Prefer bundled .jpg photo in frontend/public/images/parts; fall back to .svg."""
    from pathlib import Path

    pub_parts = Path(__file__).resolve().parents[2] / "frontend" / "public" / "images" / "parts"
    if (pub_parts / f"{part_name}.jpg").exists():
        return f"/images/parts/{part_name}.jpg"
    return f"/images/parts/{part_name}.svg"


def question_ui_for_stage(stage: str, lang: str = "en") -> dict[str, Any]:
    """Structured picture/button answer metadata so non-literate users never need to type."""
    if stage == "ask_language":
        return {
            "type": "language",
            "options": [
                {"value": "te", "label": "తెలుగు", "spoken": "తెలుగు", "sub": "Telugu"},
                {"value": "hi", "label": "हिन्दी", "spoken": "हिन्दी", "sub": "Hindi"},
                {"value": "en", "label": "English", "spoken": "English", "sub": "English"},
            ],
        }
    if stage == "crop_stage":
        labels = {
            "seed": {"en": "Seed", "hi": "बीज", "te": "విత్తనం"},
            "seedling": {"en": "Seedling", "hi": "छोटा पौधा", "te": "మొలక"},
            "vegetative": {"en": "Growing", "hi": "बढ़वार", "te": "పెరుగుదల"},
            "flowering": {"en": "Flower", "hi": "फूल", "te": "పూత"},
            "boll": {"en": "Boll", "hi": "टिंडा", "te": "కాయ"},
        }
        imgs = {
            "seed": _part_image_url("seed"),
            "seedling": _part_image_url("seedling"),
            "vegetative": _part_image_url("leaf"),
            "flowering": _part_image_url("boll"),
            "boll": _part_image_url("boll"),
        }
        return {
            "type": "stages",
            "options": [
                {"value": k, "label": labels[k].get(lang, labels[k]["en"]), "image": imgs[k]}
                for k in ("seed", "seedling", "vegetative", "flowering", "boll")
            ],
        }
    if stage == "affected_part":
        labels = {
            "leaf": {"en": "Leaf", "hi": "पत्ती", "te": "ఆకు"},
            "stem": {"en": "Stem", "hi": "तना", "te": "కాండం"},
            "root": {"en": "Root", "hi": "जड़", "te": "వేరు"},
            "boll": {"en": "Boll", "hi": "टिंडा", "te": "కాయ"},
            "seed": {"en": "Seed", "hi": "बीज", "te": "విత్తనం"},
            "seedling": {"en": "Seedling", "hi": "छोटा पौधा", "te": "మొలక"},
        }
        imgs = {
            "leaf": _part_image_url("leaf"),
            "stem": _part_image_url("stem"),
            "root": _part_image_url("root"),
            "boll": _part_image_url("boll"),
            "seed": _part_image_url("seed"),
            "seedling": _part_image_url("seedling"),
        }
        return {
            "type": "parts",
            "options": [
                {"value": k, "label": labels[k].get(lang, labels[k]["en"]), "image": imgs[k]}
                for k in ("leaf", "stem", "root", "boll", "seed", "seedling")
            ],
        }
    if stage == "symptoms":
        opts = [
            ("spots on leaf", "spots", {"en": "Spots", "hi": "धब्बे", "te": "మచ్చలు"}),
            ("leaf curl", "curl", {"en": "Curled", "hi": "मुड़ी हुई", "te": "ముడుత"}),
            ("wilting drooping", "wilt", {"en": "Wilting", "hi": "मुरझाना", "te": "వడలు"}),
            ("white powder mildew", "powder", {"en": "White powder", "hi": "सफेद पाउडर", "te": "తెల్లని పొడి"}),
            ("rotting black stem root", "rot", {"en": "Rotting", "hi": "सड़न", "te": "కుళ్ళు"}),
            ("insects worm holes", "insects", {"en": "Insects", "hi": "कीड़े", "te": "పురుగులు"}),
        ]
        return {
            "type": "symptoms",
            "options": [
                {"value": val, "icon": icon, "label": lbl.get(lang, lbl["en"])}
                for val, icon, lbl in opts
            ],
        }
    if stage == "onset":
        opts = [
            ("today", "today", {"en": "Today", "hi": "आज", "te": "ఈరోజు"}),
            ("3 days ago", "few_days", {"en": "2–5 days", "hi": "2–5 दिन", "te": "2–5 రోజులు"}),
            ("more than a week ago", "week_plus", {"en": "1 week+", "hi": "1 हफ्ता+", "te": "వారం పైగా"}),
        ]
        return {
            "type": "onset",
            "options": [{"value": v, "icon": i, "label": l.get(lang, l["en"])} for v, i, l in opts],
        }
    if stage == "field_spread":
        opts = [
            ("a few plants 5%", "few", {"en": "Few", "hi": "थोड़े", "te": "కొన్ని"}),
            ("15 percent some patches", "some", {"en": "Some", "hi": "कुछ हिस्से", "te": "కొంత భాగం"}),
            ("more than 40 percent widespread", "many", {"en": "Many", "hi": "बहुत ज्यादा", "te": "చాలా భాగం"}),
        ]
        return {
            "type": "spread",
            "options": [{"value": v, "icon": i, "label": l.get(lang, l["en"])} for v, i, l in opts],
        }
    if stage == "weather":
        opts = [
            ("heavy rain waterlogging", "rain", {"en": "Rain", "hi": "बारिश", "te": "వర్షం"}),
            ("high humidity morning dew", "humid", {"en": "Humid", "hi": "नमी", "te": "తేమ"}),
            ("hot dry weather drought", "sun", {"en": "Hot & dry", "hi": "गर्म व सूखा", "te": "ఎండ & పొడి"}),
            ("cloudy cool weather", "cloud", {"en": "Cloudy", "hi": "बादल", "te": "మబ్బులు"}),
        ]
        return {
            "type": "weather",
            "options": [{"value": v, "icon": i, "label": l.get(lang, l["en"])} for v, i, l in opts],
        }
    if stage == "recent_sprays":
        return {
            "type": "yes_no",
            "options": [
                {"value": "yes sprayed recently", "icon": "yes", "label": {"en": "Yes", "hi": "हां", "te": "అవును"}.get(lang, "Yes")},
                {"value": "no", "icon": "no", "label": {"en": "No", "hi": "नहीं", "te": "కాదు"}.get(lang, "No")},
            ],
        }
    if stage == "photo_offer":
        return {
            "type": "photo_or_skip",
            "options": [
                {"value": "photo", "icon": "camera", "label": {"en": "Photo", "hi": "फोटो", "te": "ఫోటో"}.get(lang, "Photo")},
                {"value": "skip", "icon": "skip", "label": {"en": "Result", "hi": "सलाह", "te": "ఫలితం"}.get(lang, "Result")},
            ],
        }
    return {"type": "results", "options": []}


class ConversationEngine:
    """Drives the Cotton Sahayak helpline conversation and persists everything in SQLite."""

    def __init__(
        self,
        settings: Settings,
        db: Database,
        kb: KnowledgeBase,
        gemini: GeminiClient,
    ) -> None:
        self.settings = settings
        self.db = db
        self.kb = kb
        self.gemini = gemini

    def _photo_link_for(self, call_id: str) -> str:
        return f"{self.settings.public_base_url}/photo/{call_id}"

    def start_call(
        self,
        *,
        channel: str = "web_chat",
        caller_number: str | None = None,
        preset_language: str | None = None,
    ) -> dict[str, Any]:
        call_id = uuid.uuid4().hex[:12]
        photo_link = self._photo_link_for(call_id)
        if preset_language in ("en", "hi", "te"):
            call = self.db.create_call(
                call_id,
                channel=channel,
                caller_number=caller_number,
                photo_link=photo_link,
                language=preset_language,
                stage="crop_stage",
            )
            greeting = PROMPTS["crop_stage"][preset_language]
        else:
            call = self.db.create_call(
                call_id,
                channel=channel,
                caller_number=caller_number,
                photo_link=photo_link,
                stage="ask_language",
            )
            greeting = (
                "Namaste! Welcome to Cotton Sahayak. "
                "Please choose your language: Telugu, Hindi, or English. "
                "నమస్కారం! తెలుగు కోసం 1 చెప్పండి. "
                "नमस्ते! हिंदी के लिए 2 कहें।"
            )

        msg = self.db.add_message(call_id, "assistant", greeting, source="voice" if channel in {"voice_sim", "twilio", "exotel"} else "text")
        return {
            "call": call,
            "reply": greeting,
            "stage": call["stage"],
            "language": call["language"],
            "photo_link": photo_link,
            "question_ui": question_ui_for_stage(call["stage"], call["language"] or "en"),
            "messages": [msg],
        }

    def handle_user_message(self, call_id: str, text: str, *, source: str = "text") -> dict[str, Any]:
        call = self.db.get_call(call_id)
        if call is None:
            raise KeyError(f"Call not found: {call_id}")

        user_text = (text or "").strip()
        if not user_text:
            raise ValueError("Message text cannot be empty.")

        self.db.add_message(call_id, "user", user_text, source=source)
        stage = call["stage"]
        lang = call["language"] or "en"
        slots = dict(call["slots"])

        if stage == "ask_language":
            detected = detect_language(user_text)
            if not detected:
                reply = PROMPTS["language_retry"]["en"]
                self.db.add_message(call_id, "assistant", reply, source=source)
                return self._build_response(call_id, reply)
            lang = detected
            self.db.update_call(call_id, language=lang, stage="crop_stage")
            reply = PROMPTS["crop_stage"][lang]
            self.db.add_message(call_id, "assistant", reply, source=source)
            return self._build_response(call_id, reply)

        if stage in {"crop_stage", "affected_part", "symptoms", "onset", "field_spread", "weather", "recent_sprays"}:
            slots[stage] = user_text
            next_idx = STAGE_ORDER.index(stage) + 1
            next_stage = STAGE_ORDER[next_idx]
            self.db.update_call(call_id, slots=slots, stage=next_stage)
            if next_stage == "photo_offer":
                reply = PROMPTS["photo_offer"][lang].format(photo_link=call["photo_link"])
            else:
                reply = PROMPTS[next_stage][lang]
            self.db.add_message(call_id, "assistant", reply, source=source)
            return self._build_response(call_id, reply)

        if stage == "photo_offer":
            # Regardless of whether the farmer uploaded a photo or said skip, generate diagnosis now.
            if not _is_skip(user_text):
                photos = self.db.get_photos(call_id)
                if not photos:
                    slots["photo_note"] = user_text
                    self.db.update_call(call_id, slots=slots)
            diagnosis, reply = self._run_diagnosis(call_id, source=source)
            return self._build_response(call_id, reply, diagnosis=diagnosis)

        # Already diagnosed: handle repeat or fresh question / photo re-check
        if _is_repeat(user_text) and call.get("diagnosis"):
            reply = call["diagnosis"]["spoken_response"]
            self.db.add_message(call_id, "assistant", reply, source=source)
            return self._build_response(call_id, reply, diagnosis=call["diagnosis"])

        # Re-run diagnosis if farmer supplies additional symptoms after diagnosis
        prev_symptoms = slots.get("symptoms", "")
        slots["symptoms"] = f"{prev_symptoms}; {user_text}".strip("; ")
        self.db.update_call(call_id, slots=slots)
        diagnosis, reply = self._run_diagnosis(call_id, source=source)
        return self._build_response(call_id, reply, diagnosis=diagnosis)

    def refresh_diagnosis_with_photo(self, call_id: str) -> dict[str, Any]:
        """Re-score and update the call diagnosis whenever a photo is uploaded."""
        call = self.db.get_call(call_id)
        if call is None:
            raise KeyError(f"Call not found: {call_id}")
        diagnosis, reply = self._run_diagnosis(call_id, source="photo")
        return self._build_response(call_id, reply, diagnosis=diagnosis)

    def end_call(self, call_id: str) -> dict[str, Any]:
        call = self.db.get_call(call_id)
        if call is None:
            raise KeyError(f"Call not found: {call_id}")
        updated = self.db.update_call(call_id, status="completed")
        return updated

    def _run_diagnosis(self, call_id: str, *, source: str) -> tuple[dict[str, Any], str]:
        call = self.db.get_call(call_id)
        assert call is not None
        lang = call["language"] or "en"
        slots = call["slots"]
        photos = self.db.get_photos(call_id)
        latest_photo_analysis = photos[0]["analysis"] if photos else None

        matches = self.kb.match(
            crop_stage=slots.get("crop_stage", ""),
            affected_part=slots.get("affected_part", ""),
            symptoms=slots.get("symptoms", ""),
            onset=slots.get("onset", ""),
            field_spread=slots.get("field_spread", ""),
            weather=slots.get("weather", ""),
            recent_sprays=slots.get("recent_sprays", ""),
            photo_candidate_id=latest_photo_analysis.get("candidate_id") if latest_photo_analysis else None,
            photo_confidence=latest_photo_analysis.get("confidence") if latest_photo_analysis else None,
            low_threshold=self.settings.confidence_low_threshold,
            high_threshold=self.settings.confidence_high_threshold,
            spread_escalation_percent=self.settings.field_spread_escalation_percent,
        )
        top: MatchResult = matches[0]
        runner_up = matches[1] if len(matches) > 1 else None
        entry = top.entry
        entry_name = entry["name"].get(lang, entry["name"]["en"])
        category = entry["category"]
        conf_pct = int(round(top.confidence * 100))
        safe_tx = self.kb.safe_treatment_payload(entry, lang)

        needs_escalation = top.needs_escalation
        escalation_reasons = list(top.escalation_reasons)
        if latest_photo_analysis and latest_photo_analysis.get("needs_expert_confirmation"):
            needs_escalation = True
            if "photo_unclear_needs_expert" not in escalation_reasons:
                escalation_reasons.append("photo_unclear_needs_expert")

        spoken_fallback = self._format_spoken_diagnosis(
            lang=lang,
            entry_name=entry_name,
            category=category,
            confidence_label=top.confidence_label,
            confidence_pct=conf_pct,
            safe_tx=safe_tx,
            needs_escalation=needs_escalation,
            escalation_reasons=escalation_reasons,
            photo_analysis=latest_photo_analysis,
            kisan_number=self.settings.kisan_call_centre_number,
            runner_up_name=runner_up.entry["name"].get(lang, runner_up.entry["name"]["en"]) if runner_up and runner_up.confidence >= 0.45 else None,
        )
        spoken = self.gemini.phrase_diagnosis(
            lang=lang,
            spoken_fallback=spoken_fallback,
            entry_name=entry_name,
            category=category,
            confidence_label=top.confidence_label,
            confidence_pct=conf_pct,
            safe_treatment=safe_tx,
            needs_escalation=needs_escalation,
            kisan_number=self.settings.kisan_call_centre_number,
        )

        urg = urgency_for_entry(entry)
        is_uncertain = top.confidence_label == "low" or bool(
            latest_photo_analysis and latest_photo_analysis.get("needs_expert_confirmation")
        )

        diagnosis = {
            "predicted_id": entry["id"],
            "predicted_name": entry_name,
            "predicted_name_en": entry["name"]["en"],
            "predicted_category": category,
            "image_url": self.kb.image_url_for(entry["id"]),
            "urgency": urg,
            "urgency_label": urgency_label(urg, lang),
            "confidence": top.confidence,
            "confidence_percent": conf_pct,
            "confidence_label": top.confidence_label,
            "certainty_simple": certainty_simple(top.confidence_label, lang),
            "needs_another_photo": is_uncertain,
            "matched_signals": top.matched_signals,
            "needs_escalation": needs_escalation,
            "escalation_reasons": escalation_reasons,
            "kisan_call_centre": self.settings.kisan_call_centre_number,
            "photo_used": bool(latest_photo_analysis),
            "photo_summary": latest_photo_analysis.get("summary") if latest_photo_analysis else None,
            "action_steps": self.kb.action_steps_for(entry, lang),
            "safety_pictograms": self.kb.safety_pictograms(lang),
            "safe_treatment": safe_tx,
            "spoken_response": spoken,
            "mode": "gemini_live" if self.gemini.is_live else "mock",
        }

        self.db.update_call(
            call_id,
            stage="diagnosed",
            predicted_id=entry["id"],
            predicted_name=entry["name"]["en"],
            predicted_category=category,
            confidence=top.confidence,
            confidence_label=top.confidence_label,
            needs_escalation=needs_escalation,
            escalation_reasons=escalation_reasons,
            diagnosis=diagnosis,
        )
        self.db.add_message(call_id, "assistant", spoken, source=source)
        return diagnosis, spoken

    @staticmethod
    def _format_spoken_diagnosis(
        *,
        lang: str,
        entry_name: str,
        category: str,
        confidence_label: str,
        confidence_pct: int,
        safe_tx: dict[str, Any],
        needs_escalation: bool,
        escalation_reasons: list[str],
        photo_analysis: dict[str, Any] | None,
        kisan_number: str,
        runner_up_name: str | None,
    ) -> str:
        cat_local = _category_local(category, lang)
        conf_local = _confidence_label_local(confidence_label, lang)
        photo_line = f"{photo_analysis['summary']} " if photo_analysis and photo_analysis.get("summary") else ""

        if lang == "hi":
            parts = [
                f"{photo_line}आपके बताए गए लक्षणों के आधार पर यह संभावित {entry_name} ({cat_local}) लग रहा है। "
                f"मेरा विश्वास स्तर {conf_local} ({confidence_pct}%) है — यह पक्की पुष्टि नहीं है।",
            ]
            if runner_up_name and confidence_label == "low":
                parts.append(f"संभावना {runner_up_name} की भी हो सकती है।")
            parts.append(f"तुरंत क्या करें: {safe_tx['immediate_action']}")
            parts.append(f"उपचार व प्रबंधन: {safe_tx['cultural_and_biological']}")
            if safe_tx["review_disclaimer"]:
                parts.append(safe_tx["review_disclaimer"])
            parts.append(f"बचाव: {safe_tx['prevention']}")
            parts.append(safe_tx["pesticide_safety_note"])
            if needs_escalation:
                parts.append(
                    f"महत्वपूर्ण सलाह: इस मामले की विशेषज्ञ से जांच जरूरी है। कृपया अपने स्थानीय कृषि अधिकारी या "
                    f"किसान कॉल सेंटर {kisan_number} (टोल-फ्री) पर संपर्क करें।"
                )
            return "\n\n".join(parts)

        if lang == "te":
            parts = [
                f"{photo_line}మీరు చెప్పిన లక్షణాల ప్రకారం ఇది {entry_name} ({cat_local}) కావచ్చు. "
                f"నా నమ్మకం స్థాయి {conf_local} ({confidence_pct}%) — ఇది ఖచ్చితమైన నిర్ధారణ కాదు.",
            ]
            if runner_up_name and confidence_label == "low":
                parts.append(f"{runner_up_name} ఉండే అవకాశం కూడా ఉంది.")
            parts.append(f"వెంటనే చేయవలసినది: {safe_tx['immediate_action']}")
            parts.append(f"నివారణ & యాజమాన్యం: {safe_tx['cultural_and_biological']}")
            if safe_tx["review_disclaimer"]:
                parts.append(safe_tx["review_disclaimer"])
            parts.append(f"ముందు జాగ్రత్తలు: {safe_tx['prevention']}")
            parts.append(safe_tx["pesticide_safety_note"])
            if needs_escalation:
                parts.append(
                    f"ముఖ్య సూచన: ఈ సమస్యను నిపుణులతో నిర్ధారించుకోవడం అవసరం. దయచేసి మీ స్థానిక వ్యవసాయ అధికారి లేదా "
                    f"కిసాన్ కాల్ సెంటర్ {kisan_number} (టోల్-ఫ్రీ) కు కాల్ చేయండి."
                )
            return "\n\n".join(parts)

        # English default
        parts = [
            f"{photo_line}Based on what you described, this looks like possible {entry_name} ({cat_local}). "
            f"Confidence level is {conf_local} ({confidence_pct}%) — this is not a certain diagnosis.",
        ]
        if runner_up_name and confidence_label == "low":
            parts.append(f"Another possibility to rule out is {runner_up_name}.")
        parts.append(f"Immediate action: {safe_tx['immediate_action']}")
        parts.append(f"Treatment and management: {safe_tx['cultural_and_biological']}")
        if safe_tx["review_disclaimer"]:
            parts.append(safe_tx["review_disclaimer"])
        parts.append(f"Prevention: {safe_tx['prevention']}")
        parts.append(safe_tx["pesticide_safety_note"])
        if needs_escalation:
            parts.append(
                f"Important referral: Because this case is serious or confidence is low, please speak with your local "
                f"agriculture officer or call the Kisan Call Centre at {kisan_number} (toll-free)."
            )
        return "\n\n".join(parts)

    def _build_response(
        self,
        call_id: str,
        reply: str,
        *,
        diagnosis: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        call = self.db.get_call(call_id)
        assert call is not None
        messages = self.db.get_messages(call_id)
        return {
            "call": call,
            "reply": reply,
            "stage": call["stage"],
            "language": call["language"],
            "photo_link": call["photo_link"],
            "question_ui": question_ui_for_stage(call["stage"], call["language"] or "en"),
            "diagnosis": diagnosis if diagnosis is not None else call.get("diagnosis"),
            "messages": messages,
        }
