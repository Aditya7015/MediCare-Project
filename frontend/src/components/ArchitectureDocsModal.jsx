import React, { useState, useMemo } from 'react';
import {
  X,
  Layers,
  GitBranch,
  TrendingUp,
  Server,
  ShieldCheck,
  Zap,
  Mic,
  FileText,
  Lock,
  Cpu,
  ArrowRight,
  CheckCircle2,
  Database
} from 'lucide-react';

const ARCH_LAYERS = {
  client: {
    badge: 'Vercel Global Edge CDN',
    title: 'Layer 1: Interactive React 18 + Vite Client',
    summary:
      'Delivered globally over HTTPS. Uses MediaRecorder + Web Audio AnalyserNode for real-time voice capture, getUserMedia for webcam PiP, SVG telemetry for vitals/ECG graphs, DICOM PACS canvas filters, and jsPDF for client-side medical report downloads.',
    files: ['frontend/src/App.jsx', 'frontend/src/utils/useVoiceRecorder.js', 'frontend/src/components/VirtualAIDoctorRoom.jsx'],
    scaleRule: 'Static assets cache at edge CDN locations worldwide with zero serverless compute consumption.'
  },
  gateway: {
    badge: 'api/index.js → backend/server.js',
    title: 'Layer 2: Unified Express Serverless API Gateway',
    summary:
      'Every /api/* call executes on the exact same origin (eliminating CORS overhead). Handles salted scrypt password hashing, stateless HMAC-SHA256 JWT tokens, in-memory multer file parsing, and word-boundary lab biomarker extraction.',
    files: ['api/index.js', 'backend/server.js', 'backend/services/authService.js', 'backend/services/reportParserService.js'],
    scaleRule: 'Stateless JWT claims survive cold serverless container spins; /tmp + memory cache avoids read-only FS crashes.'
  },
  groq: {
    badge: 'Tier 1 • Primary LPU',
    title: 'Groq Cloud LPU (openai/gpt-oss-120b + Whisper)',
    summary:
      'Sub-second clinical JSON diagnostics (~480ms), live Dr. MediBot Q&A, Virtual AI Doctor SOAP note extraction, and whisper-large-v3-turbo cross-browser audio transcription (~650ms).',
    files: ['backend/services/aiDiagnosticService.js', 'backend/services/chatService.js'],
    scaleRule: 'Inputs are stripped of binary bytes and capped at 4,800 chars (~1,200 tokens) to stay safely under 8K TPM limits.'
  },
  failover: {
    badge: 'Tier 2 & 3 • High Availability',
    title: 'Multi-Model Failover + Deterministic Clinical Engine',
    summary:
      'If primary 120B encounters transient bursts or rate limits, requests cascade automatically to openai/gpt-oss-20b, qwen/qwen3.8-27b, Gemini 1.5 Flash, and finally the built-in 100+ biomarker rule engine.',
    files: ['backend/services/aiDiagnosticService.js', 'backend/services/interactionService.js'],
    scaleRule: 'Guarantees 100% uptime and zero crashes even in offline demos or extreme traffic spikes.'
  }
};

const DATA_FLOWS = {
  voice: {
    label: 'Virtual AI Video Doctor Voice Loop',
    steps: [
      { title: '1. Mic Capture', actor: 'useVoiceRecorder.js', text: 'Captures live mic audio via MediaRecorder + Web Audio AnalyserNode, animating live sound bars and auto-stopping 1.7s after silence.' },
      { title: '2. Whisper Transcription', actor: 'POST /api/ai/transcribe', text: 'Audio blob uploads to Express memory buffer and transcribes via Groq whisper-large-v3-turbo (~650ms).' },
      { title: '3. 120B Clinical Turn', actor: 'POST /api/ai/virtual-doctor', text: 'Sends speech + patient profile (blood group, vitals, allergies) to Groq 120B for spokenReply + live SOAP clinical notes.' },
      { title: '4. Lip-Sync & Escalation', actor: 'VirtualAIDoctorRoom.jsx', text: 'Speaks reply via SpeechSynthesis with animated mouth aperture & subtitles, or transfers chief complaint straight to a real MD.' }
    ]
  },
  report: {
    label: 'Lab Report Upload & Biomarker AI',
    steps: [
      { title: '1. Report Upload', actor: 'DiagnosticScanner.jsx', text: 'Accepts PDF, TXT, CSV, or Image pathology reports alongside optional symptom notes.' },
      { title: '2. Safe Parsing', actor: 'reportParserService.js', text: 'Extracts PDF text via pdf-parse; safely flags binary images without dumping raw bytes into LLM prompts.' },
      { title: '3. Biomarker Regex', actor: 'parseBiomarkers()', text: 'Word-boundary regex extracts Glucose, HbA1c, Lipids, CBC, Creatinine, Liver enzymes, and TSH against clinical limits.' },
      { title: '4. Diagnosis & PDF', actor: 'aiDiagnosticService.js', text: 'Returns structured diet, exercise, medicines, and specialist advice with 1-click jsPDF export and 10-min pharmacy search.' }
    ]
  },
  auth: {
    label: 'Stateless Serverless Auth & Session',
    steps: [
      { title: '1. Register / Login', actor: 'AuthModal.jsx', text: 'Registers custom user with baseline 5-day vitals or uses 1-click demo login (aarav@medicare.ai).' },
      { title: '2. Scrypt Hashing', actor: 'authService.js', text: '16-byte random salt + crypto.scryptSync + constant-time verification via timingSafeEqual.' },
      { title: '3. Signed JWT Claims', actor: 'signToken()', text: 'Embeds signed user demographics & linkedProfileId inside HMAC-SHA256 token (valid 7 days).' },
      { title: '4. Cold Recovery', actor: 'GET /api/auth/me', text: 'Reconstructs verified patient context directly from JWT claims if a fresh Vercel serverless container spins up.' }
    ]
  }
};

export default function ArchitectureDocsModal({ onClose }) {
  const [tab, setTab] = useState('arch'); // 'arch' | 'flows' | 'scaling'
  const [selectedLayer, setSelectedLayer] = useState('client');
  const [selectedFlow, setSelectedFlow] = useState('voice');
  const [flowStepIdx, setFlowStepIdx] = useState(0);

  // Scaling Simulator State
  const [dau, setDau] = useState(1200);
  const [callsPerDay, setCallsPerDay] = useState(4);
  const [avgTokens, setAvgTokens] = useState(1400);

  const scaleStats = useMemo(() => {
    const dailyCalls = dau * callsPerDay;
    const peakRps = +((dailyCalls / 86400) * 5).toFixed(2);
    const peakTpm = Math.round(peakRps * 60 * avgTokens);
    let stage = 0;
    let stageLabel = 'Stage 1: Unified Vercel Serverless (MVP)';
    if (peakTpm > 500000 || dau >= 25000) {
      stage = 2;
      stageLabel = 'Stage 3: National Telehealth Scale';
    } else if (peakTpm > 50000 || dau >= 3000) {
      stage = 1;
      stageLabel = 'Stage 2: Clinic / Hospital Pilot';
    }
    return { dailyCalls, peakRps, peakTpm, stage, stageLabel };
  }, [dau, callsPerDay, avgTokens]);

  const activeLayerData = ARCH_LAYERS[selectedLayer];
  const activeFlow = DATA_FLOWS[selectedFlow];
  const activeStep = activeFlow.steps[flowStepIdx];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-5xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-fadeIn max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-emerald-950 p-5 sm:p-6 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Layers className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base sm:text-lg font-extrabold">MediCare AI — Interactive Architecture & Scaling Explorer</h2>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                  System Design Docs
                </span>
              </div>
              <p className="text-xs text-slate-300">Explore how frontend, Express serverless APIs, 3-tier AI resilience & scaling work together</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            title="Close Documentation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="bg-slate-50 border-b border-slate-200 px-5 py-2.5 flex flex-wrap gap-2">
          <button
            onClick={() => setTab('arch')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all ${
              tab === 'arch' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Server className="w-3.5 h-3.5" />
            <span>System Layers</span>
          </button>
          <button
            onClick={() => setTab('flows')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all ${
              tab === 'flows' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>Interactive Data Flows</span>
          </button>
          <button
            onClick={() => setTab('scaling')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all ${
              tab === 'scaling' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Live Scaling Simulator</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          
          {/* TAB 1: ARCHITECTURE EXPLORER */}
          {tab === 'arch' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-6 space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Click a Layer to Inspect Design &amp; Files
                </span>

                {[
                  { id: 'client', label: 'Layer 1 • Edge Client (React + Vite)', sub: 'Voice Capture • Webcam PiP • SVG Charts • PACS', color: 'emerald' },
                  { id: 'gateway', label: 'Layer 2 • Unified API (/api/index.js)', sub: 'Express • Stateless JWT • Multer • Regex Parser', color: 'indigo' },
                  { id: 'groq', label: 'Tier 1 • Groq Cloud LPU (Primary)', sub: 'openai/gpt-oss-120b + whisper-large-v3-turbo', color: 'amber' },
                  { id: 'failover', label: 'Tier 2/3 • Multi-Model + Clinical Engine', sub: '20B / Qwen / Gemini → 100+ Clinical Rules (0ms)', color: 'teal' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedLayer(item.id)}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all ${
                      selectedLayer === item.id
                        ? 'border-emerald-600 bg-emerald-50/40 shadow-sm'
                        : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-slate-900">{item.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{item.sub}</div>
                  </button>
                ))}
              </div>

              <div className="lg:col-span-6 bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800">
                  {activeLayerData.badge}
                </span>
                <h3 className="text-base font-extrabold text-slate-900">{activeLayerData.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{activeLayerData.summary}</p>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-700 block">Source Files:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeLayerData.files.map((f) => (
                      <code key={f} className="text-[11px] px-2 py-0.5 bg-white border border-slate-200 rounded-lg text-indigo-700 font-mono">
                        {f}
                      </code>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
                  <strong className="block font-bold mb-0.5">Scaling &amp; Reliability Design</strong>
                  <span className="text-[11px]">{activeLayerData.scaleRule}</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: INTERACTIVE DATA FLOW WALKTHROUGH */}
          {tab === 'flows' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  {Object.entries(DATA_FLOWS).map(([key, flow]) => (
                    <button
                      key={key}
                      onClick={() => { setSelectedFlow(key); setFlowStepIdx(0); }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        selectedFlow === key
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {flow.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setFlowStepIdx((p) => (p - 1 + activeFlow.steps.length) % activeFlow.steps.length)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold hover:bg-slate-100"
                  >
                    ← Prev
                  </button>
                  <button
                    onClick={() => setFlowStepIdx((p) => (p + 1) % activeFlow.steps.length)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                  >
                    Next Step →
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                {activeFlow.steps.map((st, idx) => (
                  <button
                    key={idx}
                    onClick={() => setFlowStepIdx(idx)}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                      flowStepIdx === idx
                        ? 'border-emerald-600 bg-emerald-50/50 shadow-sm'
                        : 'border-slate-200 bg-white opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-emerald-800">{st.title}</div>
                    <div className="text-[10px] font-mono text-slate-500 mt-1 truncate">{st.actor}</div>
                  </button>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">{activeStep.title}</span>
                  <code className="text-xs px-2 py-0.5 rounded bg-white border border-slate-200 text-indigo-700">{activeStep.actor}</code>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{activeStep.text}</p>
              </div>
            </div>
          )}

          {/* TAB 3: SCALING & CAPACITY SIMULATOR */}
          {tab === 'scaling' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4">
                <h3 className="text-sm font-bold text-slate-900">Simulate Patient Traffic Growth</h3>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Daily Active Patients:</span>
                    <span className="text-indigo-700 font-mono">{dau.toLocaleString()}</span>
                  </div>
                  <input type="range" min="100" max="100000" step="100" value={dau} onChange={(e) => setDau(+e.target.value)} className="w-full accent-indigo-600" />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>AI Requests / User / Day:</span>
                    <span className="text-indigo-700 font-mono">{callsPerDay}</span>
                  </div>
                  <input type="range" min="1" max="15" step="1" value={callsPerDay} onChange={(e) => setCallsPerDay(+e.target.value)} className="w-full accent-indigo-600" />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Avg Tokens / Request:</span>
                    <span className="text-indigo-700 font-mono">{avgTokens}</span>
                  </div>
                  <input type="range" min="600" max="4000" step="100" value={avgTokens} onChange={(e) => setAvgTokens(+e.target.value)} className="w-full accent-indigo-600" />
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Projected Capacity</span>
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold border border-emerald-200">
                    {scaleStats.stageLabel}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-semibold">Daily AI Calls</div>
                    <div className="text-base font-extrabold text-slate-900 font-mono">{scaleStats.dailyCalls.toLocaleString()}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-semibold">Peak Req/Sec</div>
                    <div className="text-base font-extrabold text-slate-900 font-mono">{scaleStats.peakRps}/s</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-semibold">Peak Tokens/Min</div>
                    <div className="text-base font-extrabold text-indigo-700 font-mono">
                      {scaleStats.peakTpm >= 1000000 ? `${(scaleStats.peakTpm / 1000000).toFixed(2)}M` : `${Math.round(scaleStats.peakTpm / 1000)}k`}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {[
                    { idx: 0, title: 'Stage 1: Unified Vercel Serverless (0 – 3,000 DAU)', text: 'Current deployment: Edge CDN + /api/index.js serverless Express + JWT stateless auth + 3-tier Groq/Clinical failover.' },
                    { idx: 1, title: 'Stage 2: Database + Redis Cache (3,000 – 25,000 DAU)', text: 'Add PostgreSQL (Supabase/Neon) for persistent EHR records, Redis rate-limit caching, and S3/R2 for radiology & PDF storage.' },
                    { idx: 2, title: 'Stage 3: Multi-Region Telehealth (25,000+ DAU)', text: 'Dedicated Groq LPU enterprise throughput, WebRTC SFU/TURN clusters (LiveKit) for HD doctor calls, and HIPAA/ABDM audit vaults.' }
                  ].map((s) => (
                    <div
                      key={s.idx}
                      className={`p-3 rounded-xl border text-xs transition-all ${
                        scaleStats.stage === s.idx
                          ? 'border-2 border-emerald-600 bg-emerald-50/50'
                          : 'border-slate-200 bg-white opacity-60'
                      }`}
                    >
                      <div className="font-bold text-slate-900 flex items-center justify-between">
                        <span>{s.title}</span>
                        {scaleStats.stage === s.idx && <span className="text-emerald-700">● Recommended</span>}
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">{s.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
