# Drishti AI

**Accessible AI-Powered Assistive Vision App for Blind & Low-Vision Users**  
*Recognize Currency. Read Text. Identify Objects. Gain Independence.*

---

## Overview

**Drishti AI** is a web/PWA and Android-compatible (Capacitor) assistive application built with React, TypeScript, Express, and FastAPI. It helps blind and low-vision users recognize Indian Rupee (INR) banknotes, maintain a running cash total, read printed text via OCR, and identify everyday objects using spoken audio feedback.

### Supported Currency Denominations

- **₹10** — Chocolate Brown (Sun Temple Motif)
- **₹20** — Greenish-Yellow (Ellora Caves Motif)
- **₹50** — Fluorescent Blue / Cyan (Hampi with Chariot)
- **₹100** — Lavender / Violet (Rani Ki Vav Motif)
- **₹200** — Bright Orange-Yellow (Sanchi Stupa Motif)
- **₹500** — Stone Grey (Red Fort Motif)

> **Disclaimer:** Drishti AI identifies banknote denominations for accessibility purposes only. It does **not** authenticate genuine currency or detect counterfeit notes.

---

## How to Run in the Browser

### Prerequisites

- **Node.js** 18+
- **Python** 3.10+

### 1. Install Dependencies

```bash
# Root frontend + Capacitor dependencies
npm install

# Node.js Express proxy dependencies
cd server
npm install
cd ..

# Python AI service dependencies
python -m pip install -r ai_service/requirements.txt
```

### 2. Start All 3 Services

Open three terminals in the project root:

```bash
# Terminal 1: Python FastAPI AI Service (port 8000)
python -m uvicorn ai_service.app:app --host 0.0.0.0 --port 8000

# Terminal 2: Node.js Express Proxy (port 3001)
npm run server

# Terminal 3: Vite React Frontend (port 5173)
npm run dev
```

Open **http://localhost:5173** in Google Chrome or Microsoft Edge.

---

## Four Core Features (Home Swipe / Arrow Keys)

The Home screen (`DRISHTI`) presents a 2×2 grid of large, clickable purple cards that also respond to full-screen touch swipes, mouse drags, and keyboard arrow keys (`Esc` or the **Back** button returns home from any feature):

1. **Count Currency Notes** (*Swipe Left* / `ArrowLeft` → `/count`) — Scans notes and adds each successful denomination to a running session total, speaking `"Added 100 rupees. Total is 600 rupees."`, with a live notes list, **Repeat Total**, and **Clear Total**.
2. **Detect Text (OCR)** (*Swipe Right* / `ArrowRight` → `/text-detection`) — Captures from the laptop webcam or an uploaded image, extracts printed text via RapidOCR (`/api/ocr`), displays it in large text, and reads it aloud (or speaks `"No text found"`).
3. **Detect Currency Notes** (*Swipe Up* / `ArrowUp` → `/scan`) — Opens the webcam scanner to capture and identify Indian Rupee banknotes (`₹10`–`₹500`) via `/api/predict` and announces the result and updated session total.
4. **Detect Objects** (*Swipe Down* / `ArrowDown` → `/object-detection`) — Captures from the webcam or an uploaded image, detects COCO objects via YOLOv8s (`yolov8s.pt`, `/api/objects`), lists detections, and speaks `"I can see ..."` (or `"No objects found"`).

---

## Key Features

### 1. Blind-First Onboarding & Accessibility
- **Spoken Welcome:** Announces *"Welcome to Drishti AI. Your currency recognition assistant is ready."*
- **6-Step Accessible Setup:** Covers Voice/Visual mode selection, TalkBack setup & gestures, Camera & Microphone permissions, Home Screen launch guidance, scanning posture, and voice commands.
- **Screen Reader & Keyboard Ready:** Semantic landmarks (`header`, `main`, `nav`, `section`), `aria-label`s, `aria-live="assertive"` announcements, skip-to-content link, `Arrow` + `Escape` navigation, and `>= 48px` touch targets.

### 2. Voice-First Experience (Voice Mode)
- **Web Speech API & Native Android TTS:** Powered by `voiceService` (`@capacitor-community/text-to-speech` on native, Web Speech API in browser) plus haptic feedback (`@capacitor/haptics`).
- **Push-to-Talk Voice Commands** (`@capacitor-community/speech-recognition`):
  - `"Scan Currency"`
  - `"Capture"`
  - `"Repeat Result"`
  - `"Repeat Total"`
  - `"Clear Total"`
  - `"Scan Again"`
  - `"Stop Speaking"`
  - `"Open History"`
  - `"Help"`
- **Accessible Touch Alternative:** A **Commands** sheet lets users tap any of the 9 commands directly when microphone access or speech recognition is unavailable.

### 3. Low-Vision Experience (Visual Mode)
- **High-Contrast Interface** with Dark and Light themes.
- **Adjustable Text Scale:** Small (`0.85x`), Normal (`1.0x`), Large (`1.15x`), Extra Large (`1.3x`).
- **Large Result & Session Total Display:** High-contrast `₹` numerals, denomination details, running session total, notes list, and spoken controls (**Listen**, **Repeat**, **Stop**, **Repeat Total**, **Clear Total**).

### 4. Webcam Scanning, Upload & Privacy
- **Laptop Webcam & Mobile Camera Support:** Uses `navigator.mediaDevices.getUserMedia` (`facingMode: "environment"` with fallback to any available camera) and captures JPEG frames via `<canvas>`.
- **Image Upload Fallback:** Supports JPG, PNG, and WEBP uploads (up to 10 MB) on currency, text, and object screens.
- **Privacy by Default:** Recognition history stores only denomination, timestamp, and mode (`demo` or `real`)—photos are **not** persisted to storage.

### 5. Multi-Engine AI Backend & Honest Demo Mode
- **Currency Recognition (`/api/predict`):** Combines **RapidOCR** (`rapidocr-onnxruntime`) to read printed denomination numbers/words (`10`–`500`), a **TensorFlow/Keras MobileNetV2 CNN** (`ai_service/models/currency_cnn_model.keras`), and an **OpenCV HSV chromatic fallback**.
- **Text Recognition (`/api/ocr`):** Uses **RapidOCR** to extract text lines and return joined text.
- **Object Detection (`/api/objects`):** Uses **Ultralytics YOLOv8s** (`yolov8s.pt`, `conf=0.3`, `imgsz=640`) to detect and summarize COCO classes.
- **Demo Mode & Uncertainty Handling:** Clearly labeled **DEMO MODE** when testing without the AI backend; real predictions below `0.50` confidence announce *"Unable to identify the currency clearly. Please try again."* without adding to the session total.

---

## Application Screens

| Screen | Route | Purpose |
| --- | --- | --- |
| **Onboarding** | `/` or `/onboarding` | 6-step spoken setup, TalkBack & permissions guide, Voice/Visual mode selection |
| **Home (`DRISHTI`)** | `/home` | 2×2 purple swipe/arrow-key grid for Count Currency, Text, Currency, and Object detection |
| **Count Currency** | `/count` | Running session total, notes list, Repeat/Clear Total, and webcam/upload scanning |
| **Currency Scanner** | `/scan` | Live webcam preview with Capture button and Upload link |
| **Text Detection** | `/text-detection` | Webcam capture or upload, `/api/ocr` call, large text display, spoken readout |
| **Object Detection** | `/object-detection` | Webcam capture or upload, `/api/objects` call, object list, spoken summary |
| **Image Upload** | `/upload` | Drag-and-drop / file picker (JPG, PNG, WEBP, max 10 MB) |
| **Recognition** | `/recognition` | Runs Demo or `/api/predict` currency inference and updates session total |
| **Result** | `/result` | Denomination reveal, spoken `"Added X rupees. Total is Y rupees."`, session total & notes list |
| **History** | `/history` | Past scan records with Demo/AI badges, spoken readout, and Clear All |
| **Settings** | `/settings` | Accessibility mode, Dark/Light theme, text size, speech speed, language, backend URL |
| **Help Guide** | `/help` | TalkBack gestures, voice commands, photography tips, and disclaimer |

---

## Architecture

```text
┌────────────────────────────────────────────────────────────────┐
│                  Drishti AI Frontend / Android                 │
│   React 18 + TypeScript + Vite + Tailwind + Capacitor 8        │
│   Webcam • Upload • Web Speech / Native TTS • Session Context  │
└───────────────┬────────────────────────────────┬───────────────┘
                │ Demo Mode                      │ Real AI Mode
                ▼                                ▼
  ┌───────────────────────────┐    ┌──────────────────────────────┐
  │    Built-in Demo Mode     │    │   Node.js Express Proxy      │
  │  - Sample 6 Denominations │    │   - Port 3001 (Multer/CORS)  │
  │  - Spoken & UI Testing    │    │   - Proxies /api/* routes    │
  └───────────────────────────┘    └──────────────┬───────────────┘
                                                  │ POST /api/predict, /api/ocr, /api/objects
                                                  ▼
                                   ┌──────────────────────────────┐
                                   │ Python FastAPI AI Service    │
                                   │   - Port 8000                │
                                   │   - RapidOCR (Text & Notes)  │
                                   │   - TensorFlow/Keras CNN     │
                                   │   - OpenCV Chromatic Engine  │
                                   │   - YOLOv8s (Object Detect)  │
                                   └──────────────────────────────┘
```

### API Endpoints

- `GET /api/health` — Service health, Keras/OCR load status, and active engine name.
- `GET /api/model/status` — Model availability, active engine, and supported classes.
- `POST /api/predict` — Multipart `image` upload returning `{ success, status, data: { denomination, confidence, engine, status, timestamp } }`.
- `POST /api/ocr` — Multipart `image` upload returning `{ text, lines }`.
- `POST /api/objects` — Multipart `image` upload returning `{ objects: [{ label, confidence }], summary }`.

---

## Documentation Index

- **[docs/ANDROID_UPGRADE.md](docs/ANDROID_UPGRADE.md)** — Android Capacitor setup, APK build instructions, and accessibility audit notes.
- **[server/README.md](server/README.md)** — Node.js Express proxy configuration and endpoint reference.
- **[ai_service/README.md](ai_service/README.md)** — Python FastAPI inference service setup and endpoint reference.

---

## Connecting Phones / LAN Devices (Optional)

1. Find your host PC's IPv4 address (`ifconfig` / `ip addr` on macOS/Linux, `ipconfig` on Windows; `npm run server` also prints LAN URLs on startup).
2. In the app, open **Settings → AI Engine Configuration → Laptop Backend Server URL (Port 3001)** and enter `http://<HOST_PC_IP>:3001` (or set `VITE_API_BASE_URL` in `.env` before building the APK).
3. On Windows, allow inbound TCP port `3001` through Windows Firewall if needed.

---

## Building the Android APK (Optional)

Capacitor Android configuration lives in `capacitor.config.ts` (`appId: com.drishti.ai`) and `android/`. See [docs/ANDROID_UPGRADE.md](docs/ANDROID_UPGRADE.md) and [.github/workflows/build-apk.yml](.github/workflows/build-apk.yml) for full Cloud (GitHub Actions) and Android Studio build instructions:

```bash
npm run build
npx cap sync android
npx cap open android
```

---

## Training / Updating the Keras Model

1. Prepare a labeled dataset with folders `10/`, `20/`, `50/`, `100/`, `200/`, `500/` (sorted alphabetically by `image_dataset_from_directory`).
2. Run `ai_service/colab_training_pipeline.py` in Google Colab (T4 GPU).
3. Place the exported model at `ai_service/models/currency_cnn_model.keras`.

---

## Project Structure

```text
Drishti-AI-currency/
├── .github/workflows/build-apk.yml   # Automated Android Debug APK build
├── docs/
│   └── ANDROID_UPGRADE.md            # Capacitor Android & accessibility upgrade notes
├── ai_service/
│   ├── app.py                        # FastAPI service (RapidOCR + Keras CNN + OpenCV + YOLOv8s)
│   ├── colab_training_pipeline.py    # MobileNetV2 transfer-learning script
│   ├── models/                       # Trained currency_cnn_model.keras
│   ├── requirements.txt              # Python dependencies
│   └── README.md                     # Python AI service documentation
├── android/                          # Capacitor Android native project
├── public/                           # PWA manifest and icons
├── server/
│   ├── index.js                      # Express API proxy (port 3001)
│   ├── package.json                  # Server metadata & dependencies
│   └── README.md                     # Express backend documentation
├── src/
│   ├── components/                   # Header, Layout, WebcamScanner, VoiceCommandBar, Button, Card, etc.
│   ├── contexts/                     # AppContext, SettingsContext, VoiceContext
│   ├── pages/                        # Onboarding, Home, CountCurrency, Scan, TextDetection, ObjectDetection, Upload, Recognition, Result, History, Settings, Help
│   └── services/                     # recognitionService, voiceService, speechRecognitionService, cameraService, historyService
├── capacitor.config.ts               # Capacitor configuration
├── vite.config.ts                    # Vite dev server & /api proxy config
└── package.json                      # Frontend scripts and dependencies
```
