"""Editable JSON knowledge base loader, validator, matcher, and safety filter."""

from __future__ import annotations

import json
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any

VALID_URGENCY = ("green", "yellow", "red")

DEFAULT_SAFETY_PICTOGRAMS: list[dict[str, Any]] = [
    {
        "id": "mask_gloves",
        "icon": "mask",
        "text": {
            "en": "Wear a mask and gloves before mixing or spraying.",
            "hi": "दवा मिलाने या छिड़कने से पहले मास्क और दस्ताने पहनें।",
            "te": "మందు కలిపే లేదా పిచికారీ చేసే ముందు మాస్క్ మరియు గ్లౌజులు ధరించండి.",
        },
    },
    {
        "id": "full_sleeves",
        "icon": "shirt",
        "text": {
            "en": "Wear full-sleeve clothes to cover your skin.",
            "hi": "त्वचा बचाने के लिए पूरी बांह के कपड़े पहनें।",
            "te": "చర్మాన్ని కాపాడుకోవడానికి పూర్తి చేతుల బట్టలు ధరించండి.",
        },
    },
    {
        "id": "spray_with_wind",
        "icon": "wind",
        "text": {
            "en": "Always spray along the wind direction, never into it.",
            "hi": "हमेशा हवा की दिशा में छिड़काव करें, हवा के उल्टा नहीं।",
            "te": "ఎల్లప్పుడూ గాలి వీచే దిశలోనే పిచికారీ చేయండి, ఎదురుగా కాదు.",
        },
    },
    {
        "id": "no_eat_smoke",
        "icon": "no_eat",
        "text": {
            "en": "Do not eat, drink, or smoke while spraying.",
            "hi": "छिड़काव के समय कुछ खाएं, पिएं या धूम्रपान न करें।",
            "te": "పిచికారీ చేసేటప్పుడు తినడం, తాగడం లేదా పొగత్రాగడం చేయకండి.",
        },
    },
    {
        "id": "wash_hands",
        "icon": "wash",
        "text": {
            "en": "Wash hands, face, and clothes with soap afterwards.",
            "hi": "काम के बाद हाथ, मुंह और कपड़े साबुन से अच्छी तरह धोएं।",
            "te": "తర్వాత చేతులు, ముఖం మరియు బట్టలను సబ్బుతో శుభ్రంగా కడుక్కోండి.",
        },
    },
    {
        "id": "away_from_kids",
        "icon": "kids_safe",
        "text": {
            "en": "Keep spray bottles away from children, cattle, and water.",
            "hi": "दवा की बोतलें बच्चों, पशुओं और पीने के पानी से दूर रखें।",
            "te": "మందు సీసాలను పిల్లలు, పశువులు మరియు తాగునీటికి దూరంగా ఉంచండి.",
        },
    },
]

ENTRY_STEP_ICONS: dict[str, list[str]] = {
    "seed_rot": ["drain", "inspect", "seed"],
    "damping_off": ["drain", "remove", "soil_air"],
    "seedling_blight": ["drain", "weed", "remove"],
    "bacterial_blight": ["no_wet_walk", "remove", "expert"],
    "fusarium_wilt": ["remove", "soil", "expert"],
    "verticillium_wilt": ["stop_water", "remove", "expert"],
    "root_rot": ["remove", "stop_water", "expert"],
    "grey_mildew": ["weed", "inspect", "air"],
    "alternaria_leaf_spot": ["inspect", "remove", "nutrition"],
    "cotton_leaf_curl": ["remove", "trap", "expert"],
    "pink_bollworm": ["trap", "inspect", "remove"],
    "sucking_pests": ["inspect", "trap", "beneficial"],
}

URGENCY_LABELS: dict[str, dict[str, str]] = {
    "green": {
        "en": "Low — watch closely",
        "hi": "कम — ध्यान रखें",
        "te": "తక్కువ — గమనిస్తూ ఉండండి",
    },
    "yellow": {
        "en": "Act soon",
        "hi": "जल्दी उपाय करें",
        "te": "త్వరగా చర్య తీసుకోండి",
    },
    "red": {
        "en": "Urgent — call expert",
        "hi": "जरूरी — विशेषज्ञ को कॉल करें",
        "te": "అత్యవసరం — నిపుణుడికి కాల్ చేయండి",
    },
}

CERTAINTY_SIMPLE: dict[str, dict[str, str]] = {
    "high": {
        "en": "Very likely — still good to confirm",
        "hi": "बहुत संभावना है — फिर भी पुष्टि कर लें",
        "te": "చాలా వరకు ఇదే కావచ్చు — ఒకసారి నిర్ధారించుకోండి",
    },
    "medium": {
        "en": "Maybe this — please check closely",
        "hi": "शायद यही है — ध्यान से जांचें",
        "te": "ఇది కావచ్చు — జాగ్రత్తగా పరిశీలించండి",
    },
    "low": {
        "en": "I am not sure yet — send another photo or call an expert",
        "hi": "मुझे अभी पक्का नहीं पता — एक और फोटो भेजें या विशेषज्ञ को कॉल करें",
        "te": "నాకు ఇంకా ఖచ్చితంగా తెలియదు — మరో ఫోటో పంపండి లేదా నిపుణుడికి కాల్ చేయండి",
    },
}


def urgency_for_entry(entry: dict[str, Any]) -> str:
    explicit = str(entry.get("urgency") or "").strip().lower()
    if explicit in VALID_URGENCY:
        return explicit
    sev = str(entry.get("severity_level") or "medium").lower()
    if sev == "high":
        return "red"
    if sev == "low":
        return "green"
    return "yellow"


def urgency_label(urgency: str, lang: str = "en") -> str:
    return URGENCY_LABELS.get(urgency, URGENCY_LABELS["yellow"]).get(lang, URGENCY_LABELS["yellow"]["en"])


def certainty_simple(confidence_label: str, lang: str = "en") -> str:
    return CERTAINTY_SIMPLE.get(confidence_label, CERTAINTY_SIMPLE["low"]).get(lang, CERTAINTY_SIMPLE["low"]["en"])


def _short_sentences(text: str) -> list[str]:
    parts = [p.strip() for p in re.split(r"(?<=[.!?।])\s+", (text or "").strip()) if p.strip()]
    return parts if parts else ([text.strip()] if text and text.strip() else [])


REQUIRED_LANGUAGES = ("en", "hi", "te")
VALID_CATEGORIES = ("disease", "pest")
VALID_VERIFICATION = ("verified", "needs expert review")
REQUIRED_DISEASE_IDS = (
    "seed_rot",
    "damping_off",
    "seedling_blight",
    "bacterial_blight",
    "fusarium_wilt",
    "verticillium_wilt",
    "root_rot",
    "grey_mildew",
    "alternaria_leaf_spot",
    "cotton_leaf_curl",
)
REQUIRED_PEST_IDS = ("pink_bollworm", "sucking_pests")


class KnowledgeBaseError(ValueError):
    """Raised when knowledge_base.json fails structural or safety validation."""


@dataclass(frozen=True)
class MatchResult:
    entry: dict[str, Any]
    confidence: float
    confidence_label: str
    matched_signals: list[str]
    needs_escalation: bool
    escalation_reasons: list[str]


def _normalize_text(text: str | None) -> str:
    if not text:
        return ""
    return re.sub(r"\s+", " ", text.strip().lower())


def _lang_text(value: Any, lang: str) -> str:
    if isinstance(value, dict):
        return str(value.get(lang) or value.get("en") or "")
    return str(value or "")


class KnowledgeBase:
    """In-memory validated representation of knowledge_base.json."""

    def __init__(self, path: Path) -> None:
        self.path = path
        self.raw: dict[str, Any] = {}
        self.metadata: dict[str, Any] = {}
        self.entries: list[dict[str, Any]] = []
        self.by_id: dict[str, dict[str, Any]] = {}
        self.reload()

    def reload(self) -> None:
        if not self.path.exists():
            raise KnowledgeBaseError(f"Knowledge base file not found: {self.path}")
        data = json.loads(self.path.read_text(encoding="utf-8"))
        self.validate(data)
        self.raw = data
        self.metadata = data["metadata"]
        self.entries = data["entries"]
        self.by_id = {entry["id"]: entry for entry in self.entries}

    @staticmethod
    def validate(data: dict[str, Any]) -> None:
        if not isinstance(data, dict) or "metadata" not in data or "entries" not in data:
            raise KnowledgeBaseError("KB must be a JSON object with 'metadata' and 'entries'.")
        entries = data["entries"]
        if not isinstance(entries, list) or not entries:
            raise KnowledgeBaseError("KB 'entries' must be a non-empty list.")

        seen_ids: set[str] = set()
        for entry in entries:
            entry_id = entry.get("id")
            if not entry_id or not isinstance(entry_id, str):
                raise KnowledgeBaseError("Every KB entry must have a string 'id'.")
            if entry_id in seen_ids:
                raise KnowledgeBaseError(f"Duplicate KB entry id: {entry_id}")
            seen_ids.add(entry_id)

            if entry.get("category") not in VALID_CATEGORIES:
                raise KnowledgeBaseError(f"Entry '{entry_id}' has invalid category: {entry.get('category')}")

            for field_name in ("name", "immediate_action", "prevention"):
                block = entry.get(field_name)
                if not isinstance(block, dict):
                    raise KnowledgeBaseError(f"Entry '{entry_id}' field '{field_name}' must be localized dict.")
                for lang in REQUIRED_LANGUAGES:
                    if not str(block.get(lang, "")).strip():
                        raise KnowledgeBaseError(f"Entry '{entry_id}' missing '{field_name}.{lang}'.")

            symptoms = entry.get("symptoms")
            if not isinstance(symptoms, dict) or not symptoms.get("keywords"):
                raise KnowledgeBaseError(f"Entry '{entry_id}' must define symptoms.keywords.")
            for lang in REQUIRED_LANGUAGES:
                if not str(symptoms.get(lang, "")).strip():
                    raise KnowledgeBaseError(f"Entry '{entry_id}' missing 'symptoms.{lang}'.")

            treatment = entry.get("treatment")
            if not isinstance(treatment, dict):
                raise KnowledgeBaseError(f"Entry '{entry_id}' must have a 'treatment' object.")
            cult = treatment.get("cultural_and_biological")
            if not isinstance(cult, dict) or any(not str(cult.get(l, "")).strip() for l in REQUIRED_LANGUAGES):
                raise KnowledgeBaseError(f"Entry '{entry_id}' missing localized 'treatment.cultural_and_biological'.")

            chem_options = treatment.get("chemical_options", [])
            if not isinstance(chem_options, list):
                raise KnowledgeBaseError(f"Entry '{entry_id}' chemical_options must be a list.")
            for opt in chem_options:
                status = opt.get("verification_status")
                if status not in VALID_VERIFICATION:
                    raise KnowledgeBaseError(
                        f"Entry '{entry_id}' chemical option has invalid verification_status: {status}"
                    )
                if status != "verified" and not opt.get("do_not_read_dosage", False):
                    raise KnowledgeBaseError(
                        f"Entry '{entry_id}' unverified chemical option must set do_not_read_dosage=true."
                    )

        for req in REQUIRED_DISEASE_IDS:
            if req not in seen_ids:
                raise KnowledgeBaseError(f"Missing required disease entry: {req}")
        for req in REQUIRED_PEST_IDS:
            if req not in seen_ids:
                raise KnowledgeBaseError(f"Missing required pest entry: {req}")
            matched = next(e for e in entries if e["id"] == req)
            if matched["category"] != "pest":
                raise KnowledgeBaseError(f"Entry '{req}' must be labelled category='pest'.")

    def global_pesticide_safety(self, lang: str) -> str:
        return _lang_text(self.metadata.get("global_pesticide_safety", {}), lang)

    def safety_pictograms(self, lang: str = "en") -> list[dict[str, str]]:
        return [
            {
                "id": item["id"],
                "icon": item["icon"],
                "text": _lang_text(item["text"], lang),
            }
            for item in DEFAULT_SAFETY_PICTOGRAMS
        ]

    @staticmethod
    def image_url_for(entry_id: str) -> str:
        # Prefer photorealistic .jpg when bundled in frontend/public/images/conditions; fallback to crisp local .svg
        pub_conditions = Path(__file__).resolve().parents[2] / "frontend" / "public" / "images" / "conditions"
        if (pub_conditions / f"{entry_id}.jpg").exists():
            return f"/images/conditions/{entry_id}.jpg"
        return f"/images/conditions/{entry_id}.svg"

    def action_steps_for(self, entry: dict[str, Any], lang: str = "en") -> list[dict[str, str]]:
        """Return short one-picture-per-step action cards strictly derived from KB text."""
        icons = ENTRY_STEP_ICONS.get(entry["id"], ["inspect", "remove", "expert"])
        immediate = _short_sentences(_lang_text(entry["immediate_action"], lang))
        cultural = _short_sentences(_lang_text(entry["treatment"]["cultural_and_biological"], lang))
        prevention = _short_sentences(_lang_text(entry["prevention"], lang))

        step_texts: list[str] = []
        if immediate:
            step_texts.append(immediate[0])
        if cultural:
            step_texts.append(cultural[0])
        if len(immediate) > 1 and len(step_texts) < 2:
            step_texts.append(immediate[1])
        if prevention:
            step_texts.append(prevention[0])

        steps: list[dict[str, str]] = []
        for idx, text in enumerate(step_texts[:3]):
            steps.append(
                {
                    "id": f"step_{idx + 1}",
                    "number": str(idx + 1),
                    "icon": icons[idx % len(icons)],
                    "text": text,
                }
            )
        return steps

    def update_entry(self, entry_id: str, patch: dict[str, Any]) -> dict[str, Any]:
        """Validate and persist a safe edit from the /staff dashboard back to knowledge_base.json."""
        if entry_id not in self.by_id:
            raise KeyError(f"Knowledge base entry '{entry_id}' not found.")
        updated_data = json.loads(json.dumps(self.raw))
        target = next(e for e in updated_data["entries"] if e["id"] == entry_id)

        allowed_top = {"severity_level", "urgency", "source_reference", "affected_parts", "crop_stages"}
        for key in allowed_top:
            if key in patch and patch[key] is not None:
                target[key] = patch[key]

        if "urgency" in target and target["urgency"] not in VALID_URGENCY:
            raise KnowledgeBaseError(f"Invalid urgency value: {target['urgency']}")

        for localized_field in ("name", "immediate_action", "prevention"):
            if isinstance(patch.get(localized_field), dict):
                for lang in REQUIRED_LANGUAGES:
                    if lang in patch[localized_field] and str(patch[localized_field][lang]).strip():
                        target[localized_field][lang] = str(patch[localized_field][lang]).strip()

        if isinstance(patch.get("cultural_and_biological"), dict):
            for lang in REQUIRED_LANGUAGES:
                if lang in patch["cultural_and_biological"] and str(patch["cultural_and_biological"][lang]).strip():
                    target["treatment"]["cultural_and_biological"][lang] = str(patch["cultural_and_biological"][lang]).strip()

        if isinstance(patch.get("chemical_options"), list):
            for opt in patch["chemical_options"]:
                status = opt.get("verification_status", "needs expert review")
                if status != "verified":
                    opt["verification_status"] = "needs expert review"
                    opt["do_not_read_dosage"] = True
                    opt["dosage"] = None
            target["treatment"]["chemical_options"] = patch["chemical_options"]

        self.validate(updated_data)
        tmp_path = self.path.with_suffix(".json.tmp")
        tmp_path.write_text(json.dumps(updated_data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        tmp_path.replace(self.path)
        self.reload()
        return self.by_id[entry_id]

    def get_entry(self, entry_id: str) -> dict[str, Any] | None:
        return self.by_id.get(entry_id)

    def list_summary(self) -> list[dict[str, Any]]:
        summary: list[dict[str, Any]] = []
        for entry in self.entries:
            chem = entry["treatment"].get("chemical_options", [])
            needs_review = any(opt.get("verification_status") != "verified" for opt in chem)
            urg = urgency_for_entry(entry)
            summary.append(
                {
                    "id": entry["id"],
                    "category": entry["category"],
                    "name": entry["name"],
                    "affected_parts": entry["affected_parts"],
                    "crop_stages": entry["crop_stages"],
                    "severity_level": entry["severity_level"],
                    "urgency": urg,
                    "image_url": self.image_url_for(entry["id"]),
                    "verification_status": "needs expert review" if needs_review else "verified",
                    "has_readable_dosage": any(
                        opt.get("verification_status") == "verified"
                        and not opt.get("do_not_read_dosage", True)
                        and bool(opt.get("dosage"))
                        for opt in chem
                    ),
                    "source_reference": entry.get("source_reference", ""),
                }
            )
        return summary

    def safe_treatment_payload(self, entry: dict[str, Any], lang: str = "en") -> dict[str, Any]:
        """Return strictly KB-derived treatment with unverified dosages suppressed."""
        treatment = entry["treatment"]
        readable_chemicals: list[dict[str, Any]] = []
        blocked_review_items: list[dict[str, Any]] = []

        for opt in treatment.get("chemical_options", []):
            is_verified = opt.get("verification_status") == "verified"
            can_read_dosage = (
                is_verified
                and not opt.get("do_not_read_dosage", True)
                and bool(opt.get("dosage"))
            )
            if can_read_dosage:
                readable_chemicals.append(
                    {
                        "label": opt.get("label", ""),
                        "active_ingredient": opt.get("active_ingredient"),
                        "dosage": opt.get("dosage"),
                        "verification_status": "verified",
                    }
                )
            else:
                blocked_review_items.append(
                    {
                        "label": opt.get("label", ""),
                        "verification_status": "needs expert review",
                        "dosage": None,
                        "do_not_read_dosage": True,
                        "review_note": opt.get("review_note", "Needs verification by an agriculture officer."),
                    }
                )

        unverified_notice_map = {
            "en": "Chemical options and dosages for this case are marked 'needs expert review', so I will not quote any chemical names or dosages. Please confirm approved products and exact dosages with your local agriculture officer or Kisan Call Centre.",
            "hi": "इस मामले के लिए रासायनिक दवाएं और मात्रा 'विशेषज्ञ समीक्षा आवश्यक' (needs expert review) चिह्नित हैं, इसलिए मैं कोई दवा का नाम या खुराक नहीं बताऊंगा। कृपया सही दवा और मात्रा की पुष्टि स्थानीय कृषि अधिकारी या किसान कॉल सेंटर से करें।",
            "te": "ఈ సమస్యకు రసాయన మందులు మరియు మోతాదులు 'నిపుణుల సమీక్ష అవసరం' (needs expert review) అని గుర్తించబడ్డాయి, కాబట్టి నేను ఎటువంటి మందుల పేర్లు లేదా మోతాదులను చెప్పడం లేదు. దయచేసి ఆమోదించిన మందు మరియు సరైన మోతాదును స్థానిక వ్యవసాయ అధికారి లేదా కిసాన్ కాల్ సెంటర్ నుండి నిర్ధారించుకోండి.",
        }

        return {
            "immediate_action": _lang_text(entry["immediate_action"], lang),
            "cultural_and_biological": _lang_text(treatment["cultural_and_biological"], lang),
            "prevention": _lang_text(entry["prevention"], lang),
            "pesticide_safety_note": self.global_pesticide_safety(lang),
            "verified_chemical_options": readable_chemicals,
            "unverified_options_suppressed": blocked_review_items,
            "needs_expert_review": bool(blocked_review_items),
            "review_disclaimer": unverified_notice_map.get(lang, unverified_notice_map["en"])
            if blocked_review_items
            else "",
        }

    @staticmethod
    def parse_spread_percent(field_spread_text: str | None) -> int | None:
        if not field_spread_text:
            return None
        lower = field_spread_text.lower()
        nums = [int(n) for n in re.findall(r"\d+", lower)]
        if nums:
            # Handle range like "30-40%" by taking the upper bound conservatively.
            return min(100, max(nums))
        if any(w in lower for w in ("most", "almost all", "half", "whole", "severe", "widespread", "बहुत ज्यादा", "आधा", "पूरा", "చాలా", "సగం", "మొత్తం")):
            return 50
        if any(w in lower for w in ("few", "small patch", "little", "less than", "1-2", "थोड़ा", "कम", "కొద్దిగా", "తక్కువ")):
            return 10
        if any(w in lower for w in ("quarter", "moderate", "some patches", "ఒక పావు", "కొన్ని భాగాలు", "कुछ हिस्से")):
            return 25
        return None

    @staticmethod
    def _confidence_label(score: float, low_threshold: float, high_threshold: float) -> str:
        if score >= high_threshold:
            return "high"
        if score >= low_threshold:
            return "medium"
        return "low"

    def match(
        self,
        *,
        crop_stage: str = "",
        affected_part: str = "",
        symptoms: str = "",
        onset: str = "",
        field_spread: str = "",
        weather: str = "",
        recent_sprays: str = "",
        photo_candidate_id: str | None = None,
        photo_confidence: float | None = None,
        low_threshold: float = 0.55,
        high_threshold: float = 0.78,
        spread_escalation_percent: int = 30,
    ) -> list[MatchResult]:
        stage_n = _normalize_text(crop_stage)
        part_n = _normalize_text(affected_part)
        symptom_n = _normalize_text(symptoms)
        weather_n = _normalize_text(weather)
        combined = _normalize_text(" ".join([crop_stage, affected_part, symptoms, onset, weather, recent_sprays]))
        spread_pct = self.parse_spread_percent(field_spread)

        results: list[MatchResult] = []
        for entry in self.entries:
            score = 0.0
            signals: list[str] = []

            # Affected part match (max 0.24)
            part_aliases = {
                "seed": ("seed", "seeds", "germination", "बीज", "విత్తనం"),
                "seedling": ("seedling", "sprout", "young plant", "अंकुर", "छोटा पौधा", "మొలక", "చిన్న మొక్క"),
                "leaf": ("leaf", "leaves", "foliage", "पत्ती", "पत्ते", "ఆకు", "ఆకులు"),
                "stem": ("stem", "branch", "collar", "trunk", "तना", "కాండం"),
                "root": ("root", "roots", "जड़", "వేరు", "వేర్లు"),
                "boll": ("boll", "bolls", "flower", "square", "lint", "टिंडा", "फूल", "కాయ", "పువ్వు"),
            }
            matched_part = False
            for part in entry["affected_parts"]:
                terms = part_aliases.get(part, (part,))
                if any(t in part_n for t in terms) or (not part_n and any(t in combined for t in terms)):
                    matched_part = True
                    signals.append(f"affected_part:{part}")
                    break
            if matched_part:
                score += 0.24

            # Crop stage match (max 0.16)
            stage_aliases = {
                "seed": ("seed", "sowing", "germination", "बुवाई", "విత్తన"),
                "germination": ("germinat", "sowing", "seed", "अंकुरण", "మొలక"),
                "sowing": ("sow", "seed", "बुवाई", "విత్తడం"),
                "seedling": ("seedling", "young", "10 day", "15 day", "20 day", "पौध", "మొలక"),
                "early vegetative": ("early", "3 week", "25 day", "30 day", "छोटी अवस्था", "ప్రారంభ"),
                "vegetative": ("vegetative", "growth", "branch", "बढ़वार", "పెరుగుదల"),
                "squaring": ("square", "bud", "कली", "మొగ్గ"),
                "flowering": ("flower", "bloom", "फूल", "పువ్వు"),
                "boll": ("boll", "pod", "lint", "picking", "टिंड", "కాయ"),
                "late season": ("late", "harvest", "picking", "अंतिम", "చివరి"),
            }
            for st in entry["crop_stages"]:
                terms = stage_aliases.get(st, (st,))
                if any(t in stage_n for t in terms):
                    score += 0.16
                    signals.append(f"crop_stage:{st}")
                    break

            # Symptom keyword matches (max 0.42)
            keyword_hits: list[str] = []
            for kw in entry["symptoms"]["keywords"]:
                kw_n = _normalize_text(kw)
                if kw_n and (kw_n in symptom_n or kw_n in combined):
                    keyword_hits.append(kw)
            if keyword_hits:
                # Token boost so descriptive matches score meaningfully without claiming 100% certainty.
                kw_score = min(0.42, 0.20 + 0.08 * (len(keyword_hits) - 1))
                score += kw_score
                signals.append("symptoms:" + ",".join(keyword_hits[:4]))
            elif symptom_n:
                # Soft token overlap fallback against English symptom description
                desc_tokens = {w for w in re.findall(r"[a-z]{4,}", entry["symptoms"]["en"].lower())}
                user_tokens = {w for w in re.findall(r"[a-z]{4,}", symptom_n)}
                overlap = desc_tokens & user_tokens
                if overlap:
                    score += min(0.24, 0.07 * len(overlap))
                    signals.append("symptom_words:" + ",".join(sorted(overlap)[:4]))

            # Weather match (max 0.10)
            weather_hits = [
                wt for wt in entry["weather_triggers"]
                if any(tok in weather_n for tok in wt.split() if len(tok) >= 4)
            ]
            if weather_hits:
                score += min(0.10, 0.05 * len(weather_hits))
                signals.append("weather:" + ",".join(weather_hits[:2]))

            # Photo analysis signal (if present)
            if photo_candidate_id and photo_candidate_id == entry["id"]:
                boost = 0.18 * (photo_confidence if photo_confidence is not None else 0.7)
                score += boost
                signals.append("photo_match")
            elif photo_candidate_id and photo_candidate_id != entry["id"] and (photo_confidence or 0) >= 0.7:
                # Slightly dampen mismatch when photo strongly suggests another entry
                score = max(0.0, score - 0.08)

            # Never claim 100% certainty
            confidence = round(min(0.92, max(0.05, score)), 2)
            label = self._confidence_label(confidence, low_threshold, high_threshold)

            reasons: list[str] = []
            if label == "low":
                reasons.append("low_confidence")
            if entry["severity_level"] == "high":
                reasons.append("high_severity")
            if spread_pct is not None and spread_pct >= spread_escalation_percent:
                reasons.append(f"wide_field_spread_{spread_pct}pct")
            safe_tx = self.safe_treatment_payload(entry, "en")
            if safe_tx["needs_expert_review"]:
                reasons.append("chemical_treatment_needs_expert_review")

            results.append(
                MatchResult(
                    entry=entry,
                    confidence=confidence,
                    confidence_label=label,
                    matched_signals=signals,
                    needs_escalation=bool(
                        label == "low"
                        or entry["severity_level"] == "high"
                        or (spread_pct is not None and spread_pct >= spread_escalation_percent)
                    ),
                    escalation_reasons=reasons,
                )
            )

        results.sort(key=lambda r: r.confidence, reverse=True)
        return results
