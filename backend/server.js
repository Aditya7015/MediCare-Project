import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import https from 'https';
import { fileURLToPath } from 'url';
import { extractTextFromBuffer, parseBiomarkers } from './services/reportParserService.js';
import { diagnosePatient } from './services/aiDiagnosticService.js';
import { getDoctors, getDoctorById, bookAppointment, getAppointments, completeConsultation } from './services/doctorService.js';
import { searchMedicines, getPlatformRedirects, MEDICINE_CATALOG } from './services/medicineService.js';
import { triggerEmergencySOS, getEmergencyStatus, TRAUMA_CENTERS, FIRST_AID_PROTOCOLS } from './services/emergencyService.js';
import { processChatMessage, processVirtualDoctorTurn } from './services/chatService.js';
import { getUsers, getUserById, addUserProfile, logVitalReading } from './services/userService.js';
import { checkDrugInteractions } from './services/interactionService.js';
import { registerAccount, loginAccount, getAuthenticatedSession, logoutSession } from './services/authService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });
const distPath = path.join(__dirname, '../frontend/dist');

const app = express();
const PORT = process.env.PORT || 5000;

// Configure multer for memory storage of uploaded reports
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

const allowedOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (curl, mobile, server-to-server) or if FRONTEND_URL is unrestricted
    if (!origin || allowedOrigins.length === 0) {
      return callback(null, true);
    }
    const cleanOrigin = origin.replace(/\/+$/, '');
    if (
      allowedOrigins.includes(cleanOrigin) ||
      cleanOrigin.endsWith('.vercel.app') ||
      cleanOrigin.startsWith('http://localhost')
    ) {
      return callback(null, true);
    }
    return callback(new Error('CORS blocked for origin: ' + origin));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'MediCare AI Backend',
    timestamp: new Date().toISOString(),
    features: ['AI Diagnosis', 'Report Parser', 'Doctor Telehealth', '10-Min Med Delivery', 'Emergency SOS']
  });
});

// Test Gemini API Key connectivity & validate Google Cloud restriction status
app.post('/api/ai/test-key', (req, res) => {
  const apiKey = req.body.apiKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(400).json({ valid: false, message: 'No API key provided' });
  }

  const postData = JSON.stringify({
    contents: [{ parts: [{ text: "ping" }] }]
  });

  const options = {
    hostname: 'generativelanguage.googleapis.com',
    port: 443,
    path: `/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
      'x-goog-api-key': apiKey
    },
    timeout: 6000
  };

  const probe = https.request(options, (probeRes) => {
    let body = '';
    probeRes.on('data', chunk => body += chunk);
    probeRes.on('end', () => {
      try {
        const parsed = JSON.parse(body);
        if (parsed.candidates && parsed.candidates.length > 0) {
          res.json({
            valid: true,
            model: 'gemini-1.5-flash',
            message: 'Connected to Google Gemini Live API successfully!'
          });
        } else {
          const reason = parsed.error?.details?.[0]?.reason || parsed.error?.status;
          let guidance = 'Please verify your API key string.';
          if (reason === 'ACCESS_TOKEN_TYPE_UNSUPPORTED') {
            guidance = 'In Google Cloud Console > Credentials, your key has API restriction set to "Gemini API". Please change API restrictions to "Generative Language API" (or select "Don\'t restrict key") and click Save.';
          }
          res.json({
            valid: false,
            error: parsed.error?.message || 'Authentication error',
            reason,
            guidance
          });
        }
      } catch (e) {
        res.json({ valid: false, error: e.message });
      }
    });
  });

  probe.on('error', (e) => res.json({ valid: false, error: e.message }));
  probe.on('timeout', () => {
    probe.destroy();
    res.json({ valid: false, error: 'Connection timed out' });
  });
  probe.write(postData);
  probe.end();
});

// Test Groq Cloud API Key & measure real-time LLM inference speed
app.post('/api/ai/test-groq-key', (req, res) => {
  const apiKey = req.body.apiKey || process.env.GROQ_API_KEY;
  const model = req.body.model || process.env.GROQ_MODEL || 'openai/gpt-oss-120b';

  if (!apiKey) {
    return res.status(400).json({ valid: false, message: 'No Groq API key provided' });
  }

  const startTime = Date.now();
  const postData = JSON.stringify({
    model: model,
    messages: [
      { role: 'system', content: 'You are a healthcare validation probe. Respond with JSON: {"status":"active"}' },
      { role: 'user', content: 'health_check' }
    ],
    max_tokens: 50
  });

  const options = {
    hostname: 'api.groq.com',
    port: 443,
    path: '/openai/v1/chat/completions',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
      'Authorization': `Bearer ${apiKey.trim()}`
    },
    timeout: 8000
  };

  const probe = https.request(options, (probeRes) => {
    let body = '';
    probeRes.on('data', chunk => body += chunk);
    probeRes.on('end', () => {
      const latencyMs = Date.now() - startTime;
      try {
        const parsed = JSON.parse(body);
        if (parsed.choices && parsed.choices.length > 0) {
          res.json({
            valid: true,
            model: model,
            latencyMs,
            message: `Connected to Groq Cloud Ultra-Fast AI (${model}) in ${latencyMs}ms!`,
            activeModels: ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b', 'whisper-large-v3-turbo']
          });
        } else {
          res.json({
            valid: false,
            error: parsed.error?.message || 'Authentication error with Groq',
            code: parsed.error?.code
          });
        }
      } catch (e) {
        res.json({ valid: false, error: e.message });
      }
    });
  });

  probe.on('error', (e) => res.json({ valid: false, error: e.message }));
  probe.on('timeout', () => {
    probe.destroy();
    res.json({ valid: false, error: 'Connection to Groq timed out' });
  });
  probe.write(postData);
  probe.end();
});

// Upload and parse medical reports (PDF, Images, TXT)
app.post('/api/reports/analyze', upload.single('file'), async (req, res) => {
  try {
    let extractedText = '';
    let isImageReport = false;
    let isScannedPdf = false;

    if (req.file) {
      const parsedFile = await extractTextFromBuffer(
        req.file.buffer,
        req.file.mimetype,
        req.file.originalname
      );
      extractedText = parsedFile.text || '';
      isImageReport = Boolean(parsedFile.isImage);
      isScannedPdf = Boolean(parsedFile.isScannedPdf);
    } else if (req.body.text) {
      extractedText = req.body.text;
    } else {
      return res.status(400).json({ error: 'Please upload a medical report file or provide text content' });
    }

    // Also include manually entered text alongside uploaded file if provided
    if (req.body.text && req.file) {
      extractedText = `${extractedText}\n${req.body.text}`;
    }

    const biomarkers = parseBiomarkers(extractedText);
    let parsedUserProfile = {};
    if (req.body.userProfile) {
      try {
        parsedUserProfile = typeof req.body.userProfile === 'string'
          ? JSON.parse(req.body.userProfile)
          : req.body.userProfile;
      } catch {
        parsedUserProfile = {};
      }
    }

    // Automatically trigger diagnosis based on parsed biomarkers & extracted text
    const diagnosis = await diagnosePatient({
      symptoms: req.body.symptoms || '',
      reportText: extractedText,
      biomarkers,
      userProfile: parsedUserProfile,
      apiKey: req.body.apiKey || null
    });

    res.json({
      success: true,
      isImageReport,
      isScannedPdf,
      extractedTextSnippet: extractedText.slice(0, 600),
      biomarkers,
      abnormalCount: biomarkers.filter(b => b.status !== 'Normal').length,
      diagnosis
    });
  } catch (error) {
    console.error('Error in /api/reports/analyze:', error);
    res.status(500).json({ error: 'Failed to analyze report', message: error.message });
  }
});

// AI Diagnosis Endpoint (Symptoms, Voice, Questionnaire)
app.post('/api/ai/diagnose', async (req, res) => {
  try {
    const { symptoms, reportText, questionnaire, voiceTranscript, biomarkers, userProfile, apiKey } = req.body;

    if (!symptoms && !reportText && !questionnaire && !voiceTranscript && (!biomarkers || biomarkers.length === 0)) {
      return res.status(400).json({ error: 'Please provide symptoms, voice transcript, or report findings to diagnose.' });
    }

    const diagnosis = await diagnosePatient({
      symptoms,
      reportText,
      questionnaire,
      voiceTranscript,
      biomarkers: biomarkers || [],
      userProfile: userProfile || {},
      apiKey: apiKey || null
    });

    res.json({
      success: true,
      diagnosis
    });
  } catch (error) {
    console.error('Error in /api/ai/diagnose:', error);
    res.status(500).json({ error: 'Diagnosis failed', message: error.message });
  }
});

// Doctor Consultation Directory
app.get('/api/doctors', (req, res) => {
  const { specialty, type } = req.query;
  const list = getDoctors(specialty, type);
  res.json({ success: true, count: list.length, doctors: list });
});

app.get('/api/doctors/:id', (req, res) => {
  const doctor = getDoctorById(req.params.id);
  if (!doctor) {
    return res.status(404).json({ error: 'Doctor not found' });
  }
  res.json({ success: true, doctor });
});

// Appointments Management
app.get('/api/appointments', (req, res) => {
  const list = getAppointments();
  res.json({ success: true, appointments: list });
});

app.post('/api/appointments', (req, res) => {
  try {
    const appointment = bookAppointment(req.body);
    res.status(201).json({ success: true, appointment });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/appointments/:id/complete', (req, res) => {
  const updated = completeConsultation(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ error: 'Appointment not found' });
  }
  res.json({ success: true, appointment: updated });
});

// Medicines & Quick 10-Min Delivery Catalog
app.get('/api/medicines', (req, res) => {
  const { q, category } = req.query;
  const medicines = searchMedicines(q, category);
  res.json({ success: true, count: medicines.length, medicines });
});

app.get('/api/medicines/platforms', (req, res) => {
  const { name } = req.query;
  if (!name) {
    return res.status(400).json({ error: 'Medicine name query required' });
  }
  const platforms = getPlatformRedirects(name);
  res.json({ success: true, medicineName: name, platforms });
});

// Emergency SOS & Ambulance System
app.post('/api/emergency/sos', (req, res) => {
  try {
    const sosRecord = triggerEmergencySOS(req.body);
    res.status(201).json({
      success: true,
      alert: 'EMERGENCY PROTOCOL ACTIVATED - AMBULANCE DISPATCHED',
      data: sosRecord
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to activate SOS', message: error.message });
  }
});

app.get('/api/emergency/status/:id', (req, res) => {
  const status = getEmergencyStatus(req.params.id);
  if (!status) {
    return res.status(404).json({ error: 'Emergency record not found' });
  }
  res.json({ success: true, data: status });
});

app.get('/api/emergency/trauma-centers', (req, res) => {
  res.json({ success: true, centers: TRAUMA_CENTERS });
});

app.get('/api/emergency/first-aid', (req, res) => {
  res.json({ success: true, protocols: FIRST_AID_PROTOCOLS });
});

// AI Chatbot Assistant Endpoint
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message, history, userProfile, apiKey } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message content is required' });
    }
    const result = await processChatMessage({ message, history, userProfile, apiKey });
    res.json({ success: true, ...result });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Chat failed', message: error.message });
  }
});

// Live Virtual Video AI Doctor Consultation Endpoint
app.post('/api/ai/virtual-doctor', async (req, res) => {
  try {
    const { message, history, userProfile, doctorPersona, apiKey } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Spoken or typed message is required' });
    }
    const result = await processVirtualDoctorTurn({
      message,
      history,
      userProfile,
      doctorPersona,
      apiKey
    });
    res.json({ success: true, ...result });
  } catch (error) {
    console.error('Virtual Doctor error:', error);
    res.status(500).json({ error: 'Virtual consultation failed', message: error.message });
  }
});

// Speech-to-Text Voice Transcription via Groq Whisper (whisper-large-v3-turbo)
app.post('/api/ai/transcribe', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file || !req.file.buffer || req.file.buffer.length < 100) {
      return res.status(400).json({ success: false, error: 'No audio recording received. Please check microphone permissions.' });
    }

    const effectiveGroqKey = (req.body.apiKey && req.body.apiKey.startsWith('gsk_'))
      ? req.body.apiKey
      : process.env.GROQ_API_KEY;

    if (!effectiveGroqKey) {
      return res.status(400).json({ success: false, error: 'Groq API key not configured for Whisper transcription.' });
    }

    const startTime = Date.now();
    const formData = new FormData();
    const mimeType = req.file.mimetype || 'audio/webm';
    const ext = mimeType.includes('ogg') ? 'ogg' : mimeType.includes('wav') ? 'wav' : mimeType.includes('mp4') ? 'm4a' : 'webm';
    const audioBlob = new Blob([req.file.buffer], { type: mimeType });
    formData.append('file', audioBlob, `voice_recording.${ext}`);
    formData.append('model', 'whisper-large-v3-turbo');
    formData.append('language', 'en');
    formData.append('response_format', 'json');

    const groqResp = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${effectiveGroqKey.trim()}`
      },
      body: formData
    });

    const data = await groqResp.json();
    if (!groqResp.ok) {
      throw new Error(data.error?.message || 'Whisper transcription failed');
    }

    const text = (data.text || '').trim();
    res.json({
      success: true,
      text,
      model: 'whisper-large-v3-turbo',
      latencyMs: Date.now() - startTime
    });
  } catch (error) {
    console.error('Transcription error:', error);
    res.status(500).json({ success: false, error: error.message || 'Voice transcription failed' });
  }
});

// Authentication: Register, Login, Session Check, Logout
app.post('/api/auth/register', (req, res) => {
  try {
    const result = registerAccount(req.body);
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const result = loginAccount(req.body);
    res.json(result);
  } catch (error) {
    res.status(401).json({ success: false, error: error.message });
  }
});

app.get('/api/auth/me', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const session = getAuthenticatedSession(token);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Session expired or unauthorized' });
  }
  res.json({ success: true, ...session });
});

app.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const result = logoutSession(token);
  res.json(result);
});

// Multi-User Family Profiles & Vitals History
app.get('/api/users', (req, res) => {
  res.json({ success: true, users: getUsers() });
});

app.get('/api/users/:id', (req, res) => {
  const user = getUserById(req.params.id);
  res.json({ success: true, user });
});

app.post('/api/users', (req, res) => {
  try {
    const newProfile = addUserProfile(req.body);
    res.status(201).json({ success: true, user: newProfile });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/users/:id/vitals', (req, res) => {
  try {
    const result = logVitalReading(req.params.id, req.body);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Drug-Drug Adverse Interaction Checker
app.post('/api/medicines/interaction-check', (req, res) => {
  try {
    const { medicines } = req.body;
    const result = checkDrugInteractions(medicines);
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Serve static files and bind listener only outside Vercel serverless runtime
if (!process.env.VERCEL) {
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      res.sendFile(path.join(distPath, 'index.html'), (err) => {
        if (err) next();
      });
    });
  } else {
    app.get('/', (req, res) => {
      res.json({
        status: 'online',
        service: 'MediCare AI Backend API',
        healthCheck: '/api/health'
      });
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[MediCare Backend] Running on port ${PORT}`);
  });
}

export default app;
