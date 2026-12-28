"""Isolated telephony webhook module for connecting Twilio or Exotel later.

This module intentionally stays separate from the core conversation engine so
providers can be swapped, verified with webhook signatures, or disabled cleanly.
"""

from __future__ import annotations

from xml.sax.saxutils import escape

from fastapi import APIRouter, Request, Response

router = APIRouter(prefix="/telephony", tags=["telephony"])

LOCALE_BY_LANG = {
    "en": "en-IN",
    "hi": "hi-IN",
    "te": "te-IN",
}


def _twiml_response(body_xml: str) -> Response:
    xml = f'<?xml version="1.0" encoding="UTF-8"?><Response>{body_xml}</Response>'
    return Response(content=xml, media_type="application/xml")


def _twiml_say_and_gather(text: str, action_url: str, lang: str = "en", *, finish_call: bool = False) -> Response:
    voice_lang = LOCALE_BY_LANG.get(lang, "en-IN")
    safe_text = escape(text)
    if finish_call:
        return _twiml_response(f'<Say language="{voice_lang}">{safe_text}</Say><Hangup/>')
    safe_action = escape(action_url)
    return _twiml_response(
        f'<Gather input="speech dtmf" language="{voice_lang}" action="{safe_action}" method="POST" timeout="6">'
        f'<Say language="{voice_lang}">{safe_text}</Say>'
        f"</Gather>"
        f'<Say language="{voice_lang}">Sorry, I did not hear a response. Please call Cotton Sahayak again.</Say>'
    )


def _exotel_xml(action: str, message: str, call_id: str, lang: str = "en") -> Response:
    """Minimal XML payload compatible with Exotel Passthru/Voicebot webhook patterns."""
    safe_msg = escape(message)
    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>'
        f"<CottonSahayakExotel>"
        f"<Action>{escape(action)}</Action>"
        f"<CallId>{escape(call_id)}</CallId>"
        f"<Language>{escape(LOCALE_BY_LANG.get(lang, 'en-IN'))}</Language>"
        f"<Prompt>{safe_msg}</Prompt>"
        f"</CottonSahayakExotel>"
    )
    return Response(content=xml, media_type="application/xml")


# ---------------------------------------------------------------------------
# Twilio Voice Webhooks (TwiML)
# ---------------------------------------------------------------------------


@router.post("/twilio/voice")
async def twilio_incoming_call(request: Request) -> Response:
    """Entry point webhook for incoming Twilio phone calls."""
    engine = request.app.state.engine
    form = await request.form()
    caller = str(form.get("From") or "").strip() or None
    session = engine.start_call(channel="twilio", caller_number=caller)
    call_id = session["call"]["id"]
    return _twiml_say_and_gather(
        session["reply"],
        action_url=f"/telephony/twilio/gather?call_id={call_id}",
        lang="en",
    )


@router.post("/twilio/gather")
async def twilio_gather_turn(request: Request, call_id: str) -> Response:
    """Handle one spoken or DTMF keypad response from Twilio Gather."""
    engine = request.app.state.engine
    form = await request.form()
    speech = str(form.get("SpeechResult") or "").strip()
    digits = str(form.get("Digits") or "").strip()
    farmer_input = speech or digits
    if not farmer_input:
        return _twiml_say_and_gather(
            "Sorry, I did not hear anything. Please say Telugu, Hindi, or English, or tell me your crop problem.",
            action_url=f"/telephony/twilio/gather?call_id={call_id}",
            lang="en",
        )
    try:
        result = engine.handle_user_message(call_id, farmer_input, source="voice")
    except KeyError:
        return _twiml_response("<Say>Call session not found. Please call again.</Say><Hangup/>")

    lang = result.get("language") or "en"
    is_done = result.get("stage") == "diagnosed"
    if is_done:
        engine.end_call(call_id)
    return _twiml_say_and_gather(
        result["reply"],
        action_url=f"/telephony/twilio/gather?call_id={call_id}",
        lang=lang,
        finish_call=is_done,
    )


# ---------------------------------------------------------------------------
# Exotel Voice Webhooks (Passthru / Gather)
# ---------------------------------------------------------------------------


@router.post("/exotel/call")
async def exotel_incoming_call(request: Request) -> Response:
    """Entry point webhook for incoming Exotel calls (India-friendly telephony)."""
    engine = request.app.state.engine
    content_type = request.headers.get("content-type", "")
    caller = None
    if "json" in content_type:
        body = await request.json()
        caller = str(body.get("From") or body.get("CallFrom") or "").strip() or None
    else:
        form = await request.form()
        caller = str(form.get("From") or form.get("CallFrom") or "").strip() or None

    session = engine.start_call(channel="exotel", caller_number=caller)
    return _exotel_xml("gather", session["reply"], session["call"]["id"], "en")


@router.post("/exotel/gather")
async def exotel_gather_turn(request: Request) -> Response:
    """Handle one caller speech/DTMF turn from Exotel."""
    engine = request.app.state.engine
    content_type = request.headers.get("content-type", "")
    if "json" in content_type:
        body = await request.json()
        call_id = str(body.get("call_id") or "").strip()
        farmer_input = str(body.get("text") or body.get("digits") or body.get("SpeechResult") or "").strip()
    else:
        form = await request.form()
        call_id = str(form.get("call_id") or request.query_params.get("call_id") or "").strip()
        farmer_input = str(form.get("SpeechResult") or form.get("digits") or form.get("Digits") or "").strip()

    if not call_id or not farmer_input:
        return _exotel_xml("retry", "Missing call_id or caller input.", call_id or "unknown", "en")

    try:
        result = engine.handle_user_message(call_id, farmer_input, source="voice")
    except KeyError:
        return _exotel_xml("hangup", "Call session not found.", call_id, "en")

    lang = result.get("language") or "en"
    is_done = result.get("stage") == "diagnosed"
    if is_done:
        engine.end_call(call_id)
    return _exotel_xml("hangup" if is_done else "gather", result["reply"], call_id, lang)


@router.get("/status")
def telephony_status(request: Request) -> dict:
    cfg = request.app.state.settings
    return {
        "telephony_enabled": cfg.telephony_enabled,
        "providers": {
            "twilio": {
                "incoming_webhook": "/telephony/twilio/voice",
                "gather_webhook": "/telephony/twilio/gather",
                "auth_configured": bool(cfg.twilio_auth_token),
            },
            "exotel": {
                "incoming_webhook": "/telephony/exotel/call",
                "gather_webhook": "/telephony/exotel/gather",
                "auth_configured": bool(cfg.exotel_api_key),
            },
        },
        "note": "Keep this module isolated so Twilio or Exotel credentials can be added without modifying conversation logic.",
    }
