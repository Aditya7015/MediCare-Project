// MediCare Frontend API Service (supports local proxy '/api' and split Vercel + Render VITE_API_URL)
const RAW_BASE = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.trim().replace(/\/+$/, '')
  : '';
const API_BASE = RAW_BASE
  ? (RAW_BASE.endsWith('/api') ? RAW_BASE : `${RAW_BASE}/api`)
  : '/api';

export async function fetchHealth() {
  const res = await fetch(`${API_BASE}/health`);
  return res.json();
}

export async function diagnosePatient(data) {
  const res = await fetch(`${API_BASE}/ai/diagnose`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Diagnostic request failed');
  }
  return res.json();
}

export async function uploadMedicalReport(file, textContent = '', symptoms = '', apiKey = null) {
  const formData = new FormData();
  if (file) {
    formData.append('file', file);
  }
  if (textContent) {
    formData.append('text', textContent);
  }
  if (symptoms) {
    formData.append('symptoms', symptoms);
  }
  if (apiKey) {
    formData.append('apiKey', apiKey);
  }

  const res = await fetch(`${API_BASE}/reports/analyze`, {
    method: 'POST',
    body: formData
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Report analysis failed');
  }
  return res.json();
}

export async function fetchDoctors(specialty = 'All', type = 'All') {
  const params = new URLSearchParams();
  if (specialty && specialty !== 'All') params.append('specialty', specialty);
  if (type && type !== 'All') params.append('type', type);
  
  const res = await fetch(`${API_BASE}/doctors?${params.toString()}`);
  return res.json();
}

export async function fetchAppointments() {
  const res = await fetch(`${API_BASE}/appointments`);
  return res.json();
}

export async function bookAppointment(data) {
  const res = await fetch(`${API_BASE}/appointments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Booking failed');
  }
  return res.json();
}

export async function completeConsultation(appointmentId, prescriptionData) {
  const res = await fetch(`${API_BASE}/appointments/${appointmentId}/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(prescriptionData)
  });
  return res.json();
}

export async function fetchMedicines(query = '', category = 'All') {
  const params = new URLSearchParams();
  if (query) params.append('q', query);
  if (category && category !== 'All') params.append('category', category);

  const res = await fetch(`${API_BASE}/medicines?${params.toString()}`);
  return res.json();
}

export async function triggerSOS(payload) {
  const res = await fetch(`${API_BASE}/emergency/sos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to dispatch SOS');
  }
  return res.json();
}

export async function fetchEmergencyStatus(sosId) {
  const res = await fetch(`${API_BASE}/emergency/status/${sosId}`);
  return res.json();
}

export async function fetchTraumaCenters() {
  const res = await fetch(`${API_BASE}/emergency/trauma-centers`);
  return res.json();
}

export async function fetchFirstAidProtocols() {
  const res = await fetch(`${API_BASE}/emergency/first-aid`);
  return res.json();
}

export async function sendChatMessage(payload) {
  const res = await fetch(`${API_BASE}/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Chat request failed');
  }
  return res.json();
}

export async function fetchFamilyProfiles() {
  const res = await fetch(`${API_BASE}/users`);
  return res.json();
}

export async function createFamilyProfile(data) {
  const res = await fetch(`${API_BASE}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to create profile');
  }
  return res.json();
}

export async function logUserVitals(userId, vitalData) {
  const res = await fetch(`${API_BASE}/users/${userId}/vitals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(vitalData)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to log vitals');
  }
  return res.json();
}

export async function checkDrugInteractions(medicines) {
  const res = await fetch(`${API_BASE}/medicines/interaction-check`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ medicines })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Drug check failed');
  }
  return res.json();
}

export async function testGeminiApiKey(apiKey) {
  const res = await fetch(`${API_BASE}/ai/test-key`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey })
  });
  return res.json();
}

export async function testGroqApiKey(apiKey, model = 'openai/gpt-oss-120b') {
  const res = await fetch(`${API_BASE}/ai/test-groq-key`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey, model })
  });
  return res.json();
}

export async function consultVirtualDoctor(payload) {
  const res = await fetch(`${API_BASE}/ai/virtual-doctor`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Virtual AI Doctor request failed');
  }
  return res.json();
}

export async function transcribeVoiceAudio(audioBlob, apiKey = null) {
  const formData = new FormData();
  const ext = audioBlob.type.includes('ogg') ? 'ogg' : audioBlob.type.includes('mp4') ? 'm4a' : 'webm';
  formData.append('audio', audioBlob, `recording.${ext}`);
  if (apiKey) {
    formData.append('apiKey', apiKey);
  }
  const res = await fetch(`${API_BASE}/ai/transcribe`, {
    method: 'POST',
    body: formData
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Voice transcription failed');
  }
  return data;
}

export async function registerUser(payload) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Registration failed');
  }
  if (data.token) localStorage.setItem('medicare_auth_token', data.token);
  return data;
}

export async function loginUser(payload) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Login failed');
  }
  if (data.token) localStorage.setItem('medicare_auth_token', data.token);
  return data;
}

export async function fetchAuthSession() {
  const token = localStorage.getItem('medicare_auth_token');
  if (!token) return null;
  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    localStorage.removeItem('medicare_auth_token');
    return null;
  }
  return res.json();
}

export async function logoutUser() {
  const token = localStorage.getItem('medicare_auth_token');
  if (token) {
    await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    }).catch(() => {});
  }
  localStorage.removeItem('medicare_auth_token');
}
