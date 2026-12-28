# Cotton Sahayak

**Cotton Sahayak** is a voice-first website and phone helpline prototype that helps cotton farmers — including farmers who cannot read or write — identify seed, seedling, and crop diseases (plus major pests) in **Telugu, Hindi, or English**, using spoken questions, picture cards, and photo analysis.

> **Safety notice:** This prototype is decision-support only. It never claims a diagnosis is certain, restricts treatment advice strictly to `backend/data/knowledge_base.json`, suppresses unverified chemical dosages (labelled `"needs expert review"`), shows spoken and pictorial pesticide safety rules, and escalates low-confidence or serious cases to the local Agriculture Officer or the **Kisan Call Centre (`1800-180-1551`)**.

---

## Features Built

- **Non-Literate-First Farmer UI** (`frontend/src/components/farmer/`):
  - **Auto-speak + Repeat + Audio Gate:** Every screen speaks its instructions automatically with a big **Repeat** button. If autoplay is blocked by the browser, a single large pulsing speaker button (`AudioGate.tsx`) unlocks audio.
  - **Language Screen:** Large colour-coded buttons speaking **తెలుగు (Telugu)**, **हिन्दी (Hindi)**, and **English** aloud.
  - **Strictly 3-Button Home Screen:** **Call** (phone helpline simulator), **Speak** (guided voice & picture Q&A), and **Photo** (camera upload). No login, forms, or passwords.
  - **Sunlight-Readable High Contrast:** Warm off-white background (`#F6F4EC`), bold solid borders, large touch targets, and always-visible **Kisan Call Centre `1800-180-1551`** button in the top bar.
  - **Picture Answers & Animations:** Tap real photos/cards for crop stage and affected part (**leaf, stem, root, boll, seed, seedling**), **green tick (Yes)** / **red cross (No)** buttons, plus bold **Listening / Thinking / Speaking** `VoiceOrb` animations.
  - **Safe Results & Pictorial Safety Rules:** Shows urgency banner (green / yellow / red + icon), condition photo, explicit **Disease** vs **Pest** badge, simple 3-dot certainty indicator, one-picture-per-step spoken actions, dosage suppression notice, and a 6-card pictorial pesticide safety walkthrough.
  - **Honest Unsure Fallback:** Low-confidence results route to `UnsureScreen.tsx` offering **Another Photo** or **Call Expert `1800-180-1551`**.
- **Editable JSON Knowledge Base** (`backend/data/knowledge_base.json`):
  - **10 diseases:** Seed rot, Damping-off, Seedling blight, Bacterial blight, Fusarium wilt, Verticillium wilt, Root rot, Grey mildew, Alternaria leaf spot, Cotton leaf curl disease (CLCuD)
  - **2 pests (explicitly labelled `"category": "pest"`):** Pink bollworm, Sucking pests (aphids, jassids, thrips, whitefly)
  - Localized in English (`en`), Hindi (`hi`), and Telugu (`te`).
- **One-Question-at-a-Time Dialogue Engine** (`backend/app/conversation.py`):
  - Crop stage → affected part → symptoms → onset → field spread → recent weather → recent sprays → optional photo offer → safe spoken diagnosis + escalation.
- **Browser Phone Call Simulator & Isolated Telephony Module:**
  - Dark live-call simulator (`CallSimulatorScreen.tsx`) with timer, Voice Orb, and DTMF-style `1`/`2` shortcuts (including camera/skip on photo offer).
  - Isolated **Twilio TwiML** and **Exotel XML** webhook router in `backend/app/telephony.py`.
- **Staff Portal (`/staff`)** (`frontend/src/components/StaffPortal.tsx`):
  - **Calls & Escalations:** Filterable call history, summary KPIs, expandable full transcript drawer, uploaded photo previews, confidence, and escalation reasons.
  - **Knowledge Base Audit:** Inspect and validate entries; enforces `"needs expert review"` dosage blocking.
  - **Telephony Webhooks:** Live status and endpoint reference for Twilio & Exotel.

---

## Reference Photos Status

Illustrative reference images live in `frontend/public/images/`:
- **Conditions (7/12 photorealistic `.jpg`, 5/12 `.svg` fallback):**
  - `.jpg`: `bacterial_blight.jpg`, `damping_off.jpg`, `grey_mildew.jpg`, `pink_bollworm.jpg`, `root_rot.jpg`, `seed_rot.jpg`, `verticillium_wilt.jpg`
  - `.svg` fallback: `alternaria_leaf_spot.svg`, `cotton_leaf_curl.svg`, `fusarium_wilt.svg`, `seedling_blight.svg`, `sucking_pests.svg`
- **Plant Parts (5/6 photorealistic `.jpg`, 1/6 `.svg` fallback):**
  - `.jpg`: `boll.jpg`, `leaf.jpg`, `root.jpg`, `seed.jpg`, `seedling.jpg`
  - `.svg` fallback: `stem.svg`

> Note: Generated `.jpg` files are **AI-generated illustrative reference photos** for prototype demonstration only — replace them with verified local field photographs before production deployment. Both `knowledge_base.py` and `conversation.py` automatically prefer `<name>.jpg` whenever present and fall back to `<name>.svg`.

---

## Architecture

```text
cotton-sahayak/
├── .env.example
├── README.md
├── docs/
│   ├── demo_script.md               # Step-by-step presenter script
│   └── sample_conversations.md      # 3 full demo scripts (Telugu, Hindi, English)
├── backend/
│   ├── requirements.txt
│   ├── pytest.ini
│   ├── data/
│   │   ├── knowledge_base.json      # Editable diseases & pests database
│   │   └── cotton_sahayak.db        # SQLite database (auto-created)
│   ├── uploads/                     # Uploaded farmer photos
│   ├── app/
│   │   ├── main.py                  # FastAPI entry point
│   │   ├── config.py                # .env configuration & MOCK_MODE switch
│   │   ├── db.py                    # SQLite repository
│   │   ├── knowledge_base.py        # Validator, matcher & dosage safety filter
│   │   ├── conversation.py          # Guided 1-question-at-a-time engine
│   │   ├── gemini_client.py         # Gemini chat + vision + dosage regex guard + mock fallback
│   │   ├── voice.py                 # Pluggable STT/TTS adapter (en-IN, hi-IN, te-IN)
│   │   ├── telephony.py             # Isolated Twilio & Exotel webhook router
│   │   └── routes/
│   │       ├── kb.py
│   │       ├── chat.py
│   │       ├── voice.py
│   │       ├── photos.py
│   │       └── calls.py
│   └── tests/                       # 7 pytest suites (21 tests)
└── frontend/
    ├── public/images/
    │   ├── conditions/              # 12 cotton disease & pest visuals
    │   └── parts/                   # 6 cotton plant part visuals
    └── src/
        ├── App.tsx                  # Farmer app + /staff + /photo/:callId routing
        ├── api.ts
        ├── types.ts
        ├── utils/speech.ts          # Web Speech API STT/TTS + chimes + autoplay detection
        └── components/
            ├── farmer/              # Non-literate screens (AudioGate, Language, Home, VoiceFlow, Photo, CallSim, Results, Unsure, Safety, VoiceOrb, Pictogram, FarmerTopBar)
            ├── StaffPortal.tsx      # /staff shell
            ├── Dashboard.tsx        # Call history & escalations
            └── KnowledgeBaseView.tsx
```

---

## Quick Start (Mock Mode — No API Keys Required)

### 1. Environment file
Copy `.env.example` to `.env` inside `cotton-sahayak/`:
```powershell
Copy-Item .env.example .env
```
By default, `MOCK_MODE=true` and `GEMINI_API_KEY` is blank, so everything runs end-to-end offline.

### 2. Run the FastAPI backend
```powershell
cd cotton-sahayak\backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```
API docs: `http://127.0.0.1:8000/docs`

### 3. Run the React frontend
```powershell
cd cotton-sahayak\frontend
npm install
npm run dev
```
- Farmer App: `http://localhost:5173`
- Staff Portal: `http://localhost:5173/staff`

> For live microphone STT in Telugu, Hindi, or English, use **Chrome** or **Edge**. Farmers can always tap the large picture cards without speaking or typing.

---

## Switching to Live Gemini API Mode

Edit `cotton-sahayak/.env`:
```env
MOCK_MODE=false
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL_CHAT=gemini-2.5-flash
GEMINI_MODEL_VISION=gemini-2.5-flash
```
Restart the FastAPI backend. The `/staff` header badge switches from **Mock Mode** to **Gemini Live**. Even in live mode, the backend enforces:
- Treatment advice comes only from `knowledge_base.json`.
- A regex dosage guard (`DOSAGE_PATTERN`) blocks numeric chemical dosages whenever `needs_expert_review` is true (falling back to the safe KB template).
- Low-confidence or serious cases escalate to the **Kisan Call Centre (`1800-180-1551`)**.

---

## Connecting Twilio or Exotel Later

Telephony lives exclusively in `backend/app/telephony.py`:

| Provider | Incoming Call Webhook | Turn / Gather Webhook |
|---|---|---|
| **Twilio** | `POST /telephony/twilio/voice` | `POST /telephony/twilio/gather?call_id=...` |
| **Exotel** | `POST /telephony/exotel/call` | `POST /telephony/exotel/gather` |

Check configuration anytime at `GET /telephony/status`.

---

## Updating & Verifying the Knowledge Base

Open `backend/data/knowledge_base.json`. Currently, all chemical options are intentionally kept with:
```json
"active_ingredient": null,
"dosage": null,
"verification_status": "needs expert review",
"do_not_read_dosage": true
```
Once a qualified agronomist verifies a current CIBRC / State Agricultural University product and dosage, set `"verification_status": "verified"`, fill in `"active_ingredient"` and `"dosage"`, and set `"do_not_read_dosage": false`. The validator (`knowledge_base.py`) enforces that unverified entries can never expose dosages.

---

## Running Tests

### Backend (all 7 suites — 21 tests)
```powershell
cd cotton-sahayak\backend
.\.venv\Scripts\python.exe -m pytest -v
```

### Frontend TypeScript & Production Build
```powershell
cd cotton-sahayak\frontend
npm run build
```

---

## Demo Scripts

- **Live Presenter Walkthrough:** [docs/demo_script.md](docs/demo_script.md)
- **Full Telugu / Hindi / English Conversations:** [docs/sample_conversations.md](docs/sample_conversations.md)
