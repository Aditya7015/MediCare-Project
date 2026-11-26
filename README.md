# 🏥 MediCare AI 2.0 — Next-Gen Clinical Diagnostics, Telehealth & 10-Minute Emergency Platform

> **A Comprehensive College Project on AI in Healthcare & Emergency Medical Response**  
> *Powered by Ultra-Fast Groq Cloud LLM (`openai/gpt-oss-120b` & `qwen/qwen3.8-27b`) with sub-second inference, Google Gemini 1.5 Flash, and Offline Clinical Reasoning Engine. Features End-to-End Multimodal AI Diagnosis (Reports, Real-Time Voice & Anatomical Body Map), AI Cardiometabolic & Longevity Risk Calculator, AI Radiology & PACS Scan Viewer, Smart Pill Reminder with Audio Alarm, AI MindCare & 4-7-8 Breathing Visualizer, Clinical Nutrition & Water Tracker, Longitudinal Vitals Graphs, Multi-User Family Profiles, AI Drug Interaction Checker, HD Telehealth Video Consultation, 10-Minute Medicine Delivery Integration (Tata 1mg, Apollo 24|7, Blinkit), and GPS Ambulance SOS.*

---

## ⚡ Live AI Engine Architecture
MediCare AI implements a high-resilience, triple-tier AI inference hierarchy:
1. **Groq Cloud Ultra-Fast LLM (Flagship)**:
   - Primary model: `openai/gpt-oss-120b` (120-Billion parameter clinical reasoning model) with sub-second (<500ms) execution.
   - Secondary supported models: `qwen/qwen3.8-27b`, `openai/gpt-oss-20b`, and `whisper-large-v3-turbo`.
   - Powers **Dr. MediBot 24/7 AI Companion** and **AI Diagnostic Scanner** with structured JSON output.
2. **Google Gemini 1.5 Flash**: Multimodal report reasoning.
3. **MediCare Clinical Decision Support Engine**: Deterministic fallback engine with 100+ biomarkers and clinical rule sets guaranteeing 100% zero-downtime uptime during academic evaluations and offline demonstrations.

---

## 🌟 Comprehensive Feature Matrix

### 0. ⚡ AI Cardiometabolic Risk & Longevity Calculator
- **Interactive Biomarkers & Lifestyle Sliders**:
  - Age, Gender, Height/Weight with real-time **BMI Classification** (Optimal, Overweight, Obese).
  - Resting Systolic Blood Pressure & Fasting Blood Glucose sliders.
  - Weekly aerobic exercise days and nightly sleep hours.
  - Smoking habit (Never, Former, Occasional, Daily) and Family Cardiac/Diabetes History.
- **Dynamic Visual Gauge & Real-time Metrics**:
  - **AI Longevity Index (0-100)**: Animated SVG circular gauge.
  - **Biological Age vs. Chronological Age Estimate**: Real-time biological load indicator.
  - **Cardiovascular 10-Year Risk**: Framingham-based algorithm with risk tier classification.
  - **Type 2 Diabetes 5-Year Risk**: FINDRISC-calibrated clinical score.
- **Seamless Integrations**:
  - 1-Click *"Ask Dr. MediBot"* button that sends the calculated risk profile directly to the conversational AI.
  - 1-Click *"Book Cardiologist"* navigation.

### 1. 🩻 AI Radiology & PACS Imaging Workstation
- Interactive digital radiology & dermatology viewer.
- **Preloaded Clinical Scans**:
  - **Chest PA Radiograph (X-Ray)**: Detects right lower lobe consolidation / pneumonia infiltration (94.2% AI confidence).
  - **Brain T2-FLAIR MRI**: Acute ischemic stroke signal alteration in left MCA territory (91.5% AI confidence).
  - **Dermoscopy Skin Lesion**: Evaluates atypical pigmented networks via ABCD criteria (88.7% AI confidence).
- **Interactive PACS Workstation Controls**:
  - Zoom In / Zoom Out (50% to 250%)
  - **Invert DICOM Mode** (classic negative radiograph view)
  - Real-time **Brightness** and **Contrast** range sliders
  - Computer-vision **AI Heatmap / Anomaly Bounding Box** toggle
  - **Export Official Radiology AI Report (PDF)**.

### 2. ⏰ Smart Pill Reminder & Medication Schedule
- Daily medication schedule: **Morning (08:00 AM)**, **Afternoon (01:30 PM)**, **Evening (07:00 PM)**, **Bedtime (10:00 PM)**.
- Pre-populated with active prescribed medications (Metformin, Telma 40, Limcee, Pan-40).
- **Interactive "Mark as Taken"**: Check off doses with celebratory confetti micro-animation.
- **Audio Chime Alarm Simulation**: Synthesizes a gentle hospital alarm chime using the Web Audio API (with **"Test Audio Alarm"** button).
- **Adherence Streak Counter**: Tracks consecutive compliance days and daily completion percentage.
- **"+ Add Reminder" Modal**: Set custom pill reminders with specific timings and meal instructions.

### 3. 🧘 AI MindCare & Neuro-Wellness Suite
- **Interactive 4-7-8 Calming Breath Visualizer**:
  - Vagus nerve parasympathetic activation: **Inhale (4s)** (expanding green circle) → **Hold (7s)** (pulsing blue circle) → **Exhale (8s)** (contracting teal circle).
  - Web Audio ambient chime tones on phase transitions.
  - Cycle tracking and pause/resume controls.
- **Clinical GAD-7 Anxiety & Stress Screener**:
  - 5-question validated questionnaire with instant distress index calculation (Minimal, Mild, Moderate, Severe).
  - Actionable clinical coping guidance and 1-click **Tele-Psychiatrist booking**.

### 4. 🥗 Clinical Nutrition & Hydration Tracker
- **Interactive Water Flask**:
  - Dynamic animated liquid level rising with each logged drink (+250ml glass, +500ml bottle).
  - Calculates daily hydration percentage toward the 3,000ml goal.
- **Disease-Calibrated Macro Targets**:
  - Automatically adjusts daily calories, carbohydrates, protein, healthy fats, and dietary fiber based on the active patient's profile (e.g. low-glycemic carbs for Sunita's diabetes, low-sodium for Ramesh's hypertension).

### 5. 📖 Medical Terms Dictionary & Quick Lookup
- Instant search for medical terms (HbA1c, Systole, Diastole, Dyslipidemia, Creatinine, SpO2, TSH, Platelets).
- Plain-English clinical definitions and normal reference intervals.

### 6. 🤖 24/7 AI Clinical Chatbot Assistant ("Dr. MediBot")
- Floating conversational assistant widget available across all views.
- **Natural Language Medical Dialogue**: Ask about symptoms, lab test explanations, fever care, and dosage guidelines.
- **Voice In & Voice Out**: Dictate your medical questions with real-time speech recognition; listen to Dr. MediBot's replies via SpeechSynthesis.
- **Context-Aware Navigation Shortcuts**: Dr. MediBot provides dynamic shortcut pills that take you directly to relevant sections (*"Check my symptoms"*, *"View my health graphs"*, *"Consult a doctor"*, *"Order 10-min medicines"*).
- **Hybrid AI Engine**: Connects to **Google Gemini 1.5 Flash** (when an API key is provided) or uses the internal **Expert Clinical Dialogue Engine**.

### 7. 📈 Interactive Longitudinal Health Graphs & Vitals Dashboard
- **Blood Glucose Trend Graph**:
  - Interactive SVG visual line chart tracking Fasting Blood Sugar (FBS) and Post-Prandial Glucose (PPBS) across 7 check-in dates.
  - Shaded **Target Healthy Glycemic Zone** (70–140 mg/dL) for easy evaluation.
- **Blood Pressure & Pulse Chart**:
  - Dual-line graph tracking Systolic and Diastolic pressure over time.
  - Normal threshold lines at **120 mmHg** and **80 mmHg**.
- **Live Vitals Cards**:
  - Fasting Sugar, Blood Pressure (Sys/Dia), Resting Heart Rate with **Live Animated ECG Wave SVG**, and Pulse Oximeter SpO2.
- **Interactive Vitals Logging Form**:
  - Log today's blood sugar, blood pressure, and heart rate readings. Submitting updates the charts dynamically in real time.

### 8. 👨‍👩‍👧‍👦 Multi-User Family Health Manager
- Manage health records separately for individual family members:
  - **Aarav Sharma (Self, 26Y)** — Active, mild allergies.
  - **Sunita Sharma (Mother, 54Y)** — Type 2 Diabetes Mellitus & Dyslipidemia.
  - **Ramesh Sharma (Father, 58Y)** — Stage 1 Essential Hypertension & Cardiac history.
  - **Ananya Sharma (Daughter, 6Y)** — Pediatric profile & routine checkups.
- **Instant Family Switcher**: Switch active family members with 1 click from the top navigation bar.
- **"+ Add New Family Member"**: Create profiles with age, gender, relation, blood group, chronic conditions, and drug allergies.

### 9. 🛡️ AI Drug-Drug Interaction & Contraindication Checker
- Select 2 or more medications (e.g. *Aspirin + Ibuprofen*, *Metformin + Alcohol*, *Telmisartan + Potassium*).
- Instant pharmacological screening:
  - Severity level (*Severe Risk*, *Moderate Precaution*, *Safe Combination*).
  - Pharmacological mechanism (e.g., competitive antiplatelet inhibition, lactic acidosis potentiation, hyperkalemia).
  - Clinical guidance and safer alternative medications.

### 10. 🫀 Interactive Anatomical Human Body Map
- Clickable anatomical human silhouette with glowing target nodes (Head, Throat, Chest, Abdomen, Spine, Knees).
- One-click **"Feed Selected Symptoms to AI Scanner"** to trigger clinical diagnosis.

### 11. 🩺 Multimodal AI Medical Diagnosis
- **Medical Report Upload & Lab Biomarker Parsing**: Upload PDF or text lab reports. Automatically extracts biomarkers (FBS, PPBS, HbA1c, Cholesterol, Hemoglobin, BP, etc.), compares with clinical reference ranges, and flags abnormalities.
- **Real-Time Voice Consultation**: Speech recognition with sound wave animations and SpeechSynthesis audio feedback.
- **5-Step Guided Questionnaire Wizard**: Evaluates age, gender, anatomical region, symptom clusters, pain scale (1–10), and medical history.
- **Clinical Output**: Condition name, confidence gauge (e.g. 89%), key precautions, personalized diet plan, safe exercise routine, and suggested medications.
- **Instant PDF Summary**: One-click clinical report export (`jspdf`).

### 12. 👨‍⚕️ Doctor Telehealth Video Suite
- Directory of verified specialist physicians across Cardiology, Diabetology, General Medicine, Dermatology, Pulmonology, and Pediatrics.
- Book **Online Video Call** or **In-Clinic Hospital Visit** with celebratory confetti.
- **Live Telehealth Video Call Suite**: Real-time patient webcam preview (`navigator.mediaDevices.getUserMedia`), camera/mic controls, simulated doctor video stream with audio waves, consultation timer, in-call chat, and downloadable digital prescription PDF.

### 13. 💊 10-Minute Medicine Store
- In-app catalog of essential medicines with dosage instructions and discounts.
- ⚡ **10-Minute Express Delivery Guarantee** with simulated rider dispatch and countdown tracker.
- **Direct Multi-Platform Comparison & Redirects**:
  - 🔴 **Tata 1mg**
  - 🔵 **Apollo 24|7 Pharmacy** (10–20 min)
  - 🟡 **Blinkit Quick Meds** (10 min instant drop)
  - 🟢 **PharmEasy**
- In-app Cart Drawer and express checkout.

### 14. 🚨 Emergency SOS & Live GPS Ambulance Dispatch
- 1-Tap Emergency SOS Alert with siren audio alert.
- Live interactive route map simulation showing ambulance vehicle (`DL-01-AMB-4092`) driving toward the patient with real-time ETA countdown.
- Onboard Paramedic details (`Paramedic Rajesh Kumar, EMT-P`) with direct calling.
- Advanced Cardiac Life Support (ACLS) equipment telemetry (Oxygen ventilator, defibrillator, vital monitor).
- Nearest Level-1 Trauma Centers with **Live ICU Bed & Ventilator Availability** and **Blood Bank Stock**.
- **Interactive CPR Audio Metronome**: Real-time synthesized audio clicks at **110 BPM** (AHA guideline) with a pulsing visual heart beat animation.
- Step-by-step first-aid protocols (Choking / Heimlich, Acute Heart Attack, Severe Bleeding).

---

## 🚀 Running the Project

```bash
# Navigate to the workspace
cd "MediCare Project"

# Start the unified full-stack server
npm start
```
Open **[http://localhost:5000](http://localhost:5000)** in your browser!

### Development Mode (Hot Reloading):
```bash
npm run dev:backend    # Terminal 1: backend on :5000
npm run dev:frontend   # Terminal 2: frontend on :5173
```
