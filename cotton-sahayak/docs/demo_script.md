# Cotton Sahayak — Live Demo Script

This presenter script walks through **Cotton Sahayak** end-to-end in about **5–7 minutes** using **Mock Mode** (no API keys required). Every screen speaks aloud automatically in **Telugu, Hindi, or English**; use **Chrome** or **Edge** for live microphone speech-to-text.

---

## Pre-Demo Setup (1 minute)

Start both servers from `cotton-sahayak/`:

```powershell
# Terminal 1 — FastAPI backend (port 8000)
.\backend\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000

# Terminal 2 — React frontend (port 5173)
npm --prefix frontend run dev
```

Open:
- **Farmer App:** `http://localhost:5173`
- **Staff Portal:** `http://localhost:5173/staff`

*(Keep speakers on so the audience can hear automatic voice prompts.)*

---

## Scene 1 — Non-Literate First Entry & Language Choice (45 sec)

1. Open `http://localhost:5173`.
   - *Point out:* If the browser blocks autoplay audio, a single large pulsing speaker button (**Audio Gate**) appears to unlock sound.
2. On the **Language Screen**, point out the three huge colour-coded buttons: **తెలుగు (Telugu)**, **हिन्दी (Hindi)**, and **English**.
   - Tap the **Repeat** button in the top bar — notice it replays each language in its own voice.
   - Point out the persistent red **Kisan Call Centre `1800-180-1551`** button in the top bar (present on every farmer screen).
3. Tap **English** (or **తెలుగు** / **हिन्दी** for a regional demo).
   - *Point out:* Spoken confirmation plays before transitioning cleanly to the Home screen.

---

## Scene 2 — Three-Button Home Screen (30 sec)

1. Point out the **sunlight-readable high-contrast design** (warm off-white background, thick borders, large touch targets, zero login or forms).
2. Highlight that the Home screen has **strictly three actions**:
   - **Call** (green phone icon) — browser phone helpline simulator
   - **Speak** (teal microphone icon) — guided one-question-at-a-time voice & picture Q&A
   - **Photo** (amber camera icon) — direct camera upload for Gemini Vision analysis

---

## Scene 3 — Guided Speak Flow with Picture Cards (90 sec)

1. Tap **Speak**.
   - *Point out:* The animated **Voice Orb** shows **Speaking** (green waves), **Listening** (blue pulse when tapped), and **Thinking** (amber spinner).
2. Answer strictly by **tapping pictures** (no reading or typing needed):
   - Crop stage: tap **Boll**
   - Affected part: show the 6 clear cards (**Leaf, Stem, Root, Boll, Seed, Seedling** — real photos on 5/6 parts, crisp SVG fallback for stem) → tap **Boll**
   - Symptoms: tap **Insects** (or speak *"pink worm inside boll"*)
   - Onset: tap **2–5 days**
   - Field spread: tap the spread option (e.g. **>30%**) to trigger high-severity escalation
   - Weather & Recent sprays: use the **green tick (Yes)** / **red cross (No)** cards
   - Photo offer: tap **Skip** (or tap **Photo** to jump directly into camera capture)
3. **If confident (Results Screen):**
   - Show the **colour + icon urgency banner** (green / yellow / red)
   - Show the **real condition photo** and explicit **Pest (red)** vs **Disease (green)** badge
   - Show the **simple 3-dot certainty meter** (no jargon)
   - Step through **1 picture per spoken action card** (`Next` / `Back` + speaker icon)
   - Point out the amber warning: *"Ask an Agriculture Officer before using any spray"* (`needs expert review` dosages are never read aloud!)
   - Tap **Safety Rules** to walk through the **6 pictorial pesticide safety cards** (mask & gloves → full sleeves → wind direction → no eating/smoking → wash hands → away from children).
4. **If low confidence (Unsure Screen):**
   - Show how the app honestly says *"Not sure yet"* and offers only two clear actions: **Take Another Photo** or **Call Expert `1800-180-1551`**.

---

## Scene 4 — Direct Photo Capture Demo (45 sec)

1. Return Home and tap **Photo**.
2. Point out the clear **camera framing overlay** inside the square guide.
3. Upload a cotton leaf/boll photo from your device (in Mock Mode, deterministic analysis runs offline; with `GEMINI_API_KEY` set and `MOCK_MODE=false`, Gemini Vision analyzes the image against the KB catalog only).
   - *Tip:* Upload an unclear/dark image to demonstrate automatic fallback to the **Unsure Screen** + escalation to `1800-180-1551`.

---

## Scene 5 — Phone Helpline Call Simulator (60 sec)

1. Return Home and tap **Call**.
   - *Point out:* Dark phone-call theme signals an active voice call with a live timer (`Call Live • 00:xx`).
2. Explain that a farmer on a **basic keypad phone with no internet or smartphone** hears the exact same flow via **Twilio or Exotel** webhooks (isolated in `backend/app/telephony.py`).
3. Demonstrate the **DTMF shortcut buttons**:
   - `✔ 1` / `✖ 2` for Yes/No turns
   - On the photo offer step, `1` (camera icon) switches to photo upload while `2` (skip icon) continues straight to spoken diagnosis.
4. Tap **End Call** to close and log the call in SQLite.

---

## Scene 6 — Staff Portal (`/staff`) (60 sec)

1. Open `http://localhost:5173/staff` in a new tab.
2. **Calls & Escalations tab:**
   - Show live summary counters (`Total Calls`, `Completed`, `Escalated to Expert`, `Photos Analyzed`).
   - Click the call you just made to open the **transcript drawer**, showing every turn, prediction, confidence, escalation reason, and uploaded photo preview.
3. **Knowledge Base tab:**
   - Show **10 diseases** and **2 pests** (explicitly labelled separately as `disease` vs `pest`).
   - Point out every unverified chemical option is locked as **`needs expert review`** with **`Dosage readable: No (blocked)`**.
4. **Telephony Webhooks tab:**
   - Show the isolated **Twilio TwiML** (`/telephony/twilio/voice`, `/telephony/twilio/gather`) and **Exotel XML** (`/telephony/exotel/call`, `/telephony/exotel/gather`) endpoints and live config status.

---

## Regional Conversation Scripts

For full turn-by-turn **Telugu**, **Hindi**, and **English** scripts, see [`docs/sample_conversations.md`](sample_conversations.md).

---

## Common Demo Q&A Talking Points

- **Can the AI invent a pesticide or dosage?** No. `knowledge_base.py` blocks unverified dosages, `gemini_client.py` runs a regex dosage guard (`DOSAGE_PATTERN`) on live Gemini responses, and falls back to the safe KB template if violated.
- **How do we connect a real toll-free number?** Point Twilio or Exotel webhooks to `backend/app/telephony.py` — no changes to the farmer UI or conversation engine required.
- **How do we switch from Mock Mode to Live Gemini?** Set `MOCK_MODE=false` and `GEMINI_API_KEY=...` in `cotton-sahayak/.env` and restart the backend; the `/staff` header badge switches from **Mock Mode** to **Gemini Live**.
