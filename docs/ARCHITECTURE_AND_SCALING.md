# MediCare AI 2.0 — Architecture, Working Design & Scaling Guide

> **Interactive Versions**:
> - **Inside the Web App**: Click **Docs** in the top navigation bar (or **Architecture & Scaling Docs** in the footer) to inspect layers interactively, step through live data flows, and simulate traffic scaling.

---

## 1. High-Level System Architecture

MediCare AI runs as a **Unified Single-Origin Full-Stack Application** deployed on **Vercel** (Edge CDN for the React 18 SPA + Serverless Functions via `api/index.js` wrapping Express.js):

```mermaid
flowchart TB
  Client["React 18 + Vite SPA (Vercel Edge CDN)\n• MediaRecorder Mic + Web Audio Analyser\n• Webcam PiP + SpeechSynthesis Lip-Sync\n• SVG Vitals / ECG + Radiology PACS + jsPDF"]

  Client -->|"Same-Origin HTTPS /api/* (Zero CORS Latency)"| Gateway["Express Serverless API (/api/index.js → backend/server.js)\n• Stateless HMAC-SHA256 JWT Auth (scryptSync)\n• Multer In-Memory Upload (<= 4.5MB)\n• Regex Word-Boundary Lab Biomarker Parser"]

  Gateway -->|"Tier 1: Primary (~480–670ms)"| Groq["Groq Cloud LPU\n• openai/gpt-oss-120b (Reasoning + SOAP JSON)\n• whisper-large-v3-turbo (Speech-to-Text)"]
  Gateway -->|"Tier 2: Auto-Failover"| Failover["Multi-Model Pool\n• openai/gpt-oss-20b → qwen/qwen3.8-27b\n• Google Gemini 1.5 Flash"]
  Gateway -->|"Tier 3: Offline Safe-Mode (<2ms)"| Rules["Deterministic Clinical Knowledge Engine\n• 100+ Biomarker Thresholds\n• Drug-Drug Interaction Matrix"]
```

---

## 2. How Key Workflows Operate

### A. Live Virtual Video AI Doctor Consultation
1. **Microphone Capture (`frontend/src/utils/useVoiceRecorder.js`)**: Requests mic audio via `getUserMedia`, samples `AnalyserNode` frequency bins for live audio bars, and automatically stops recording `1.7s` after speech ends.
2. **Cross-Browser Whisper Transcription (`POST /api/ai/transcribe`)**: Streams recorded audio (`.webm`/`.ogg`/`.wav`) via `FormData` to Groq **`whisper-large-v3-turbo`** (~650ms), bypassing unreliable browser-only SpeechRecognition APIs.
3. **Structured Clinical Dialogue (`POST /api/ai/virtual-doctor`)**: Sends transcribed text, patient context (age, blood group, allergies, latest vitals), and conversation history to **`openai/gpt-oss-120b`**, returning `spokenReply` + live `clinicalNotes` (Chief Complaint, Differential, Lab Tests, Rx) + `escalateToHuman` flag.
4. **Lip-Sync & Escalation (`VirtualAIDoctorRoom.jsx`)**: Plays speech aloud with animated SVG mouth aperture and subtitles, and transfers the case directly into `DoctorConsultation.jsx` for booking a real specialist.

### B. Medical Report Upload & Diagnosis Pipeline
1. **Safe File Extraction (`backend/services/reportParserService.js`)**: Extracts selectable text from PDFs (`pdf-parse` + `pdftotext` fallback locally) and flags binary image uploads safely (`isImage: true`) so raw image bytes never corrupt LLM token budgets.
2. **Word-Boundary Biomarker Parsing**: Matches Fasting Glucose, PPBS, HbA1c, Total Cholesterol, Triglycerides, HDL/LDL, Hemoglobin, WBC, Platelets, Creatinine, Uric Acid, SGPT/SGOT, TSH, Vitamin D/B12, and BP against clinical ranges without substring false positives.
3. **3-Tier Resilient Diagnosis (`backend/services/aiDiagnosticService.js`)**: Truncates excerpts safely under `4,800` characters to fit comfortably inside Groq's `8,000` TPM ceiling, normalizes JSON output, and cascades smoothly across models down to the deterministic Clinical Knowledge Engine.

### C. Stateless Serverless Authentication
- Passwords use 16-byte random salts + `crypto.scryptSync` + constant-time `crypto.timingSafeEqual`.
- Sessions issue 7-day HMAC-SHA256 signed JWT tokens embedding verified profile claims (`accountId`, `name`, `email`, `linkedProfileId`, `age`, `gender`, `bloodGroup`).
- On Vercel's read-only filesystem (`/var/task`), accounts use `/tmp` + memory caching, and `GET /api/auth/me` recovers verified session state statelessly across cold serverless invocations.

---

## 3. Scaling Blueprint (From College MVP to Hospital Scale)

| Stage | Daily Active Users (DAU) | Peak Load Estimate | Architecture & Upgrades Needed |
| :--- | :--- | :--- | :--- |
| **Stage 1: College / MVP (Current)** | 0 – 3,000 | ~0.2 – 1.7 RPS | Unified Vercel Edge CDN + `/api/index.js` Serverless Express + Stateless JWT + Groq On-Demand + 3-Tier Clinical Fallback |
| **Stage 2: Clinic Pilot** | 3,000 – 25,000 | ~1.7 – 14 RPS | Add **PostgreSQL (Supabase/Neon)** for persistent EHR history, **Upstash Redis** for response caching & rate limiting, and **S3/R2** for encrypted PDF/DICOM scans |
| **Stage 3: National Telehealth** | 25,000+ | 14+ RPS | Dedicated **Groq Dev/Enterprise LPU** capacity, **WebRTC SFU/TURN** clusters (LiveKit/Mediasoup) for real multi-party HD calls, and HIPAA/ABDM audit logging |
