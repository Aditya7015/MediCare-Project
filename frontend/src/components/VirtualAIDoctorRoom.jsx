import React, { useState, useEffect, useRef } from 'react';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  PhoneOff,
  Send,
  Sparkles,
  Stethoscope,
  FileText,
  Download,
  UserCheck,
  Activity,
  ShieldCheck,
  Zap,
  MessageSquare,
  Pill,
  AlertTriangle,
  Radio,
  RefreshCw,
  ArrowRight
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { consultVirtualDoctor } from '../services/api';
import { useVoiceRecorder } from '../utils/useVoiceRecorder';

const AI_DOCTORS = [
  {
    id: 'aria',
    name: 'Dr. Aria Sharma',
    credentials: 'MD, Internal Medicine & Clinical AI',
    specialty: 'General & Internal Medicine',
    accentColor: 'emerald',
    skinTone: '#F4C9A8',
    hairColor: '#1E293B',
    coatColor: '#FFFFFF',
    shirtColor: '#0D9488',
    gender: 'female',
    voicePitch: 1.12,
    voiceRate: 0.98,
    greeting: 'Hello! I am Dr. Aria, your Virtual AI Physician. I can see your health profile right here. How are you feeling today, and what symptoms can I help evaluate?'
  },
  {
    id: 'vikram',
    name: 'Dr. Vikram Rao',
    credentials: 'MD, DM Cardiology & Urgent Triage AI',
    specialty: 'Cardiology & Emergency Triage',
    accentColor: 'indigo',
    skinTone: '#E8B894',
    hairColor: '#0F172A',
    coatColor: '#FFFFFF',
    shirtColor: '#3730A3',
    gender: 'male',
    voicePitch: 0.92,
    voiceRate: 0.96,
    greeting: 'Good day! I am Dr. Vikram, AI Senior Cardiologist and Triage Specialist. Let us take a look at how you are feeling. Please tell me your primary concern or any vitals you noticed.'
  }
];

// Interactive Animated SVG Virtual Doctor with Blinking, Expressions & Real-Time Lip-Sync
function VirtualDoctorAvatar({ doctor, isSpeaking, isListening, isThinking, mouthLevel, isBlinking }) {
  const isFemale = doctor.gender === 'female';

  // Mouth path based on speech amplitude (0 = closed smile, 1 = slightly open, 2 = medium, 3 = wide)
  const renderMouth = () => {
    if (!isSpeaking || mouthLevel === 0) {
      return (
        <path
          d="M 88 122 Q 100 129 112 122"
          fill="none"
          stroke="#9F4A4A"
          strokeWidth="3"
          strokeLinecap="round"
        />
      );
    }
    if (mouthLevel === 1) {
      return (
        <ellipse cx="100" cy="123" rx="8" ry="3.5" fill="#7F1D1D" stroke="#9F4A4A" strokeWidth="1.5" />
      );
    }
    if (mouthLevel === 2) {
      return (
        <ellipse cx="100" cy="124" rx="10" ry="6" fill="#7F1D1D" stroke="#9F4A4A" strokeWidth="1.5" />
      );
    }
    return (
      <path
        d="M 89 120 Q 100 133 111 120 Q 100 118 89 120 Z"
        fill="#7F1D1D"
        stroke="#9F4A4A"
        strokeWidth="1.5"
      />
    );
  };

  return (
    <div className="relative flex items-center justify-center w-64 h-64 sm:w-80 sm:h-80 select-none">
      {/* Ambient Speaking / Listening Acoustic Rings */}
      <div
        className={`absolute inset-2 rounded-full transition-all duration-300 ${
          isSpeaking
            ? 'bg-emerald-500/20 ring-4 ring-emerald-400/50 scale-105 animate-pulse'
            : isListening
            ? 'bg-sky-500/20 ring-4 ring-sky-400/60 scale-105 animate-ping'
            : isThinking
            ? 'bg-amber-500/15 ring-4 ring-amber-400/40 animate-pulse'
            : 'bg-white/5 ring-2 ring-white/10'
        }`}
      />
      {isSpeaking && (
        <div
          className="absolute inset-0 rounded-full border-2 border-emerald-400/40 transition-transform duration-150"
          style={{ transform: `scale(${1 + mouthLevel * 0.04})` }}
        />
      )}

      {/* Main Clinical Studio Portrait SVG */}
      <svg
        viewBox="0 0 200 215"
        className={`w-full h-full drop-shadow-2xl transition-transform duration-500 ${
          isSpeaking ? 'translate-y-[-2px]' : isListening ? 'rotate-[-1deg]' : ''
        }`}
      >
        <defs>
          <radialGradient id="studioBg" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor={doctor.id === 'aria' ? '#115E59' : '#312E81'} />
            <stop offset="100%" stopColor="#0F172A" />
          </radialGradient>
          <clipPath id="avatarCircle">
            <circle cx="100" cy="105" r="92" />
          </clipPath>
        </defs>

        {/* Studio Circular Frame */}
        <circle cx="100" cy="105" r="92" fill="url(#studioBg)" stroke="rgba(255,255,255,0.18)" strokeWidth="2.5" />

        <g clipPath="url(#avatarCircle)">
          {/* Subtle Hospital Background Glow */}
          <circle cx="100" cy="70" r="65" fill="rgba(255,255,255,0.06)" />

          {/* Back Hair for Female Doctor */}
          {isFemale && (
            <path
              d="M 55 90 Q 50 150 62 175 L 138 175 Q 150 150 145 90 Q 140 42 100 42 Q 60 42 55 90 Z"
              fill={doctor.hairColor}
            />
          )}

          {/* Shoulders & Shirt */}
          <path d="M 35 205 Q 45 155 100 155 Q 155 155 165 205 Z" fill={doctor.shirtColor} />

          {/* White Doctor Coat */}
          <path d="M 32 205 Q 44 156 80 155 L 92 205 Z" fill={doctor.coatColor} />
          <path d="M 168 205 Q 156 156 120 155 L 108 205 Z" fill={doctor.coatColor} />
          {/* Coat Lapels */}
          <polygon points="80,155 94,195 72,188" fill="#E2E8F0" />
          <polygon points="120,155 106,195 128,188" fill="#E2E8F0" />

          {/* Neck */}
          <rect x="86" y="135" width="28" height="28" rx="10" fill={doctor.skinTone} />
          <path d="M 86 142 Q 100 150 114 142 L 114 136 L 86 136 Z" fill="rgba(0,0,0,0.08)" />

          {/* Stethoscope around neck */}
          <path
            d="M 76 156 Q 74 185 100 188 Q 126 185 124 156"
            fill="none"
            stroke="#334155"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="100" cy="189" r="6.5" fill="#94A3B8" stroke="#1E293B" strokeWidth="2" />
          <circle cx="100" cy="189" r="2.5" fill="#0EA5E9" />

          {/* Doctor Name Badge on Coat */}
          <rect x="122" y="175" width="24" height="13" rx="2.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
          <rect x="125" y="178" width="18" height="2.5" rx="1" fill={doctor.id === 'aria' ? '#0D9488' : '#4F46E5'} />
          <rect x="125" y="182" width="12" height="2" rx="1" fill="#94A3B8" />

          {/* Ears */}
          <ellipse cx="62" cy="102" rx="6" ry="10" fill={doctor.skinTone} />
          <ellipse cx="138" cy="102" rx="6" ry="10" fill={doctor.skinTone} />

          {/* Head / Face */}
          <path
            d="M 64 90 Q 64 52 100 52 Q 136 52 136 90 Q 136 138 100 142 Q 64 138 64 90 Z"
            fill={doctor.skinTone}
          />

          {/* Hair Top */}
          {isFemale ? (
            <path
              d="M 62 88 Q 62 46 100 46 Q 138 46 138 88 Q 124 66 102 68 Q 78 68 62 88 Z"
              fill={doctor.hairColor}
            />
          ) : (
            <path
              d="M 63 84 Q 63 45 100 45 Q 137 45 137 84 Q 130 62 100 62 Q 70 62 63 84 Z"
              fill={doctor.hairColor}
            />
          )}

          {/* Eyebrows (subtle lift when listening) */}
          <path
            d={`M 75 ${isListening ? 82 : 84} Q 84 ${isListening ? 78 : 80} 92 84`}
            fill="none"
            stroke="#1E293B"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d={`M 108 84 Q 116 ${isListening ? 78 : 80} 125 ${isListening ? 82 : 84}`}
            fill="none"
            stroke="#1E293B"
            strokeWidth="2.6"
            strokeLinecap="round"
          />

          {/* Eyes (Animated Blinking) */}
          {isBlinking ? (
            <>
              <path d="M 76 96 Q 83 99 90 96" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M 110 96 Q 117 99 124 96" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
            </>
          ) : (
            <>
              <ellipse cx="83" cy="96" rx="5.5" ry="4.5" fill="#FFFFFF" />
              <circle cx="83.5" cy="96" r="3" fill="#1E293B" />
              <circle cx="84.5" cy="94.8" r="1" fill="#FFFFFF" />

              <ellipse cx="117" cy="96" rx="5.5" ry="4.5" fill="#FFFFFF" />
              <circle cx="117.5" cy="96" r="3" fill="#1E293B" />
              <circle cx="118.5" cy="94.8" r="1" fill="#FFFFFF" />
            </>
          )}

          {/* Stylish Medical Glasses for Dr. Aria */}
          {isFemale && (
            <g stroke="#334155" strokeWidth="1.6" fill="rgba(255,255,255,0.08)">
              <rect x="72" y="89" width="22" height="14" rx="5" />
              <rect x="106" y="89" width="22" height="14" rx="5" />
              <line x1="94" y1="95" x2="106" y2="95" />
            </g>
          )}

          {/* Subtle Beard/Jaw shading for Dr. Vikram */}
          {!isFemale && (
            <path
              d="M 72 118 Q 100 144 128 118 Q 124 138 100 141 Q 76 138 72 118 Z"
              fill="rgba(15,23,42,0.12)"
            />
          )}

          {/* Nose */}
          <path d="M 100 98 L 97 110 L 103 111" fill="none" stroke="rgba(120,60,30,0.35)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

          {/* Lip-Synced Mouth */}
          {renderMouth()}
        </g>
      </svg>

      {/* Speaking Voice Equalizer Overlay */}
      {isSpeaking && (
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex items-end space-x-1 bg-slate-900/90 border border-emerald-500/40 px-3 py-1.5 rounded-full shadow-lg">
          {[0.5, 0.9, 0.6, 1, 0.7, 0.85, 0.4].map((mult, idx) => (
            <span
              key={idx}
              className="w-1 bg-emerald-400 rounded-full transition-all duration-100"
              style={{
                height: `${Math.max(4, (mouthLevel + 1) * 4 * mult)}px`
              }}
            />
          ))}
          <span className="text-[10px] font-bold text-emerald-300 pl-1.5">Speaking</span>
        </div>
      )}
    </div>
  );
}

export default function VirtualAIDoctorRoom({
  currentUser,
  userApiKey,
  onConnectHumanDoctor,
  onOrderMedicines
}) {
  const [selectedDoctor, setSelectedDoctor] = useState(AI_DOCTORS[0]);
  const [callActive, setCallActive] = useState(true);
  const [callSeconds, setCallSeconds] = useState(0);

  // Hardware & Voice states
  const [cameraOn, setCameraOn] = useState(true);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [handsFreeMode, setHandsFreeMode] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [mouthLevel, setMouthLevel] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);

  // Subtitles & Transcript
  const [liveCaption, setLiveCaption] = useState('');
  const [inputText, setInputText] = useState('');
  const [rightTab, setRightTab] = useState('transcript'); // 'transcript' | 'notes'
  const [transcript, setTranscript] = useState([]);
  const [followUpOptions, setFollowUpOptions] = useState([
    'I have had fever and mild cough for 2 days',
    'My blood pressure feels a bit elevated today',
    'Can you explain how to improve my sleep & diet?'
  ]);

  // Live Clinical SOAP Notes updated by AI
  const [clinicalNotes, setClinicalNotes] = useState({
    chiefComplaint: 'Awaiting patient symptom presentation...',
    suspectedCondition: 'Initial Telehealth Screening',
    urgencyLevel: 'Routine',
    recommendedSpecialist: 'General Physician',
    suggestedTests: ['Vital Signs Review', 'Baseline Wellness Screen'],
    suggestedPrescription: ['Maintain hydration (2.5-3L daily)']
  });
  const [escalationSuggested, setEscalationSuggested] = useState(false);
  const [lastLatencyMs, setLastLatencyMs] = useState(null);

  const patientVideoRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const transcriptRef = useRef([]);
  const transcriptEndRef = useRef(null);
  const sendMessageRef = useRef(null);

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  // Real Microphone Capture + Groq Whisper Voice Transcription
  const {
    isRecording: isListening,
    isTranscribing,
    audioLevel,
    voiceError,
    setVoiceError,
    toggleRecording: rawToggleMic
  } = useVoiceRecorder({
    apiKey: userApiKey,
    autoSilenceStop: handsFreeMode,
    onTranscript: (spokenText) => {
      if (spokenText && sendMessageRef.current) {
        sendMessageRef.current(spokenText);
      }
    }
  });

  const toggleListening = () => {
    if (isSpeaking) {
      window.speechSynthesis?.cancel();
      setIsSpeaking(false);
    }
    rawToggleMic();
  };

  // Initialize greeting when mounted or doctor switched
  useEffect(() => {
    const firstName = currentUser?.name ? currentUser.name.split(' ')[0] : 'there';
    const personalizedGreeting = `Hello ${firstName}! I am ${selectedDoctor.name}, ${selectedDoctor.credentials}. I have your health profile open. How are you feeling today, and what symptoms or questions would you like to discuss?`;

    setTranscript([
      {
        sender: 'doctor',
        text: personalizedGreeting,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setLiveCaption(personalizedGreeting);
    if (callActive && !speakerMuted) {
      speakDoctorReply(personalizedGreeting, selectedDoctor, false);
    }
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, [selectedDoctor.id]);

  // Call duration clock
  useEffect(() => {
    if (!callActive) return;
    const timer = setInterval(() => {
      setCallSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [callActive]);

  // Natural blinking loop
  useEffect(() => {
    const blinkLoop = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 150);
    }, 3800);
    return () => clearInterval(blinkLoop);
  }, []);

  // Lip-sync mouth animation loop while speaking
  useEffect(() => {
    if (!isSpeaking) {
      setMouthLevel(0);
      return;
    }
    const mouthInterval = setInterval(() => {
      setMouthLevel(Math.floor(Math.random() * 4));
    }, 130);
    return () => clearInterval(mouthInterval);
  }, [isSpeaking]);

  // Initialize Patient Webcam PiP
  useEffect(() => {
    let active = true;
    async function initWebcam() {
      if (!callActive || !cameraOn) {
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
        }
        return;
      }
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
          if (!active) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          mediaStreamRef.current = stream;
          if (patientVideoRef.current) {
            patientVideoRef.current.srcObject = stream;
          }
        }
      } catch {
        // Webcam blocked or unavailable - graceful initials overlay handles it
      }
    }
    initWebcam();
    return () => {
      active = false;
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [callActive, cameraOn]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Text-to-Speech for Virtual Doctor
  const speakDoctorReply = (text, doctorObj = selectedDoctor, allowAutoListen = true) => {
    if (!('speechSynthesis' in window) || speakerMuted) {
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*_#`]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.pitch = doctorObj.voicePitch;
    utterance.rate = doctorObj.voiceRate;

    // Pick matching gender voice if available in browser
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const preferred = voices.find((v) =>
        doctorObj.gender === 'female'
          ? /female|samantha|victoria|zira|aria|google us english/i.test(v.name)
          : /male|daniel|david|alex|google uk english male/i.test(v.name)
      );
      if (preferred) utterance.voice = preferred;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      if (allowAutoListen && handsFreeMode && callActive) {
        // Optional subtle cue; user can click mic anytime
      }
    };
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // Send Patient Message to Virtual Doctor Backend (Groq 120B)
  const handleSendPatientMessage = async (overrideMessage = null) => {
    const text = (overrideMessage || inputText).trim();
    if (!text || isThinking) return;

    // Check if patient explicitly asked for human specialist
    if (text.toLowerCase().includes('connect me to a real') || text.toLowerCase().includes('human specialist')) {
      onConnectHumanDoctor(clinicalNotes.recommendedSpecialist, clinicalNotes.chiefComplaint);
      return;
    }

    const patientEntry = {
      sender: 'patient',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedHistory = [...transcriptRef.current, patientEntry];
    setTranscript(updatedHistory);
    setInputText('');
    setIsThinking(true);
    setLiveCaption('Dr. ' + selectedDoctor.name.split(' ')[1] + ' is reviewing your symptoms...');

    try {
      const res = await consultVirtualDoctor({
        message: text,
        history: updatedHistory.slice(-6),
        userProfile: currentUser || {},
        doctorPersona: selectedDoctor,
        apiKey: userApiKey
      });

      if (res.success) {
        const reply = res.spokenReply || 'Could you tell me a little more about how long this has been happening?';
        const docEntry = {
          sender: 'doctor',
          text: reply,
          source: res.source,
          latencyMs: res.latencyMs,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setTranscript((prev) => [...prev, docEntry]);
        setLiveCaption(reply);
        if (res.latencyMs) setLastLatencyMs(res.latencyMs);

        if (res.clinicalNotes) {
          setClinicalNotes((prev) => ({
            ...prev,
            ...res.clinicalNotes
          }));
        }
        if (Array.isArray(res.followUpOptions) && res.followUpOptions.length > 0) {
          setFollowUpOptions(res.followUpOptions);
        }
        if (res.escalateToHuman) {
          setEscalationSuggested(true);
        }

        speakDoctorReply(reply, selectedDoctor);
      }
    } catch (err) {
      const fallbackText = 'I heard you clearly, let us double check your symptoms. Could you clarify if this started suddenly or gradually?';
      setTranscript((prev) => [
        ...prev,
        { sender: 'doctor', text: fallbackText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ]);
      setLiveCaption(fallbackText);
      speakDoctorReply(fallbackText, selectedDoctor);
    } finally {
      setIsThinking(false);
    }
  };

  sendMessageRef.current = handleSendPatientMessage;

  // Download PDF Summary of AI Video Call
  const downloadCallReportPDF = () => {
    const doc = new jsPDF();
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 36, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('MediCare AI - Virtual Video Consultation Summary', 14, 17);
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'normal');
    doc.text(`Physician: ${selectedDoctor.name} (${selectedDoctor.credentials}) | Date: ${new Date().toLocaleString()}`, 14, 27);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`Patient: ${currentUser?.name || 'Guest Patient'} (${currentUser?.age || '--'}Y / ${currentUser?.gender || '--'} / Blood: ${currentUser?.bloodGroup || '--'})`, 14, 48);

    doc.text('Chief Complaint:', 14, 60);
    doc.setFont('helvetica', 'normal');
    doc.text(doc.splitTextToSize(clinicalNotes.chiefComplaint, 180), 14, 66);

    doc.setFont('helvetica', 'bold');
    doc.text(`Suspected Assessment: ${clinicalNotes.suspectedCondition}`, 14, 82);
    doc.text(`Urgency Level: ${clinicalNotes.urgencyLevel} | Recommended Human Specialist: ${clinicalNotes.recommendedSpecialist}`, 14, 90);

    let y = 104;
    doc.text('Suggested Diagnostic Tests:', 14, y);
    y += 6;
    doc.setFont('helvetica', 'normal');
    (clinicalNotes.suggestedTests || []).forEach((t) => {
      doc.text(`• ${t}`, 18, y);
      y += 6;
    });

    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.text('Provisional Supportive Care & Advice:', 14, y);
    y += 6;
    doc.setFont('helvetica', 'normal');
    (clinicalNotes.suggestedPrescription || []).forEach((p) => {
      doc.text(`• ${p}`, 18, y);
      y += 6;
    });

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('NOTE: Generated during MediCare AI Virtual Video Consultation. Confirm prescription medicines with a licensed MD.', 14, 282);

    doc.save(`MediCare_AI_Video_Consult_${Date.now()}.pdf`);
  };

  if (!callActive) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-3xl p-8 border border-slate-200 shadow-lg text-center space-y-5 animate-fadeIn">
        <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <Video className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900">AI Video Consultation Ended</h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          Your session lasted {formatTimer(callSeconds)}. You can download your consultation notes, reconnect with {selectedDoctor.name}, or escalate directly to a verified human doctor.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            onClick={() => {
              setCallActive(true);
              setCallSeconds(0);
            }}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center space-x-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Restart Virtual AI Call</span>
          </button>
          <button
            onClick={downloadCallReportPDF}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Download Call Notes (PDF)</span>
          </button>
          <button
            onClick={() => onConnectHumanDoctor(clinicalNotes.recommendedSpecialist, clinicalNotes.chiefComplaint)}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center space-x-2"
          >
            <Stethoscope className="w-4 h-4" />
            <span>Connect to Real Human Doctor</span>
          </button>
        </div>
      </div>
    );
  }

  const latestVitals = currentUser?.vitalsHistory?.[currentUser.vitalsHistory.length - 1];

  return (
    <div className="space-y-5 animate-fadeIn">
      
      {/* Top Studio Header & Persona Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-indigo-600 text-white flex items-center justify-center shadow-md">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900">
                Virtual Video AI Doctor Studio
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800 flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping"></span>
                <span>LIVE VOICE & VIDEO</span>
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Face-to-face real-time consultation powered by Groq 120B AI • Zero wait time • Instant escalation to human MDs
            </p>
          </div>
        </div>

        {/* Select Virtual Doctor Persona */}
        <div className="flex items-center space-x-2">
          {AI_DOCTORS.map((doc) => (
            <button
              key={doc.id}
              onClick={() => setSelectedDoctor(doc)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center space-x-2 ${
                selectedDoctor.id === doc.id
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${doc.id === 'aria' ? 'bg-emerald-400' : 'bg-indigo-400'}`}></span>
              <span>{doc.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Consultation Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* LEFT: Live Video Call Stage (7 cols) */}
        <div className="lg:col-span-7 bg-slate-950 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col justify-between min-h-[560px] relative">
          
          {/* Top Video Telemetry Overlay */}
          <div className="p-4 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-b from-slate-900/95 to-transparent z-10">
            <div className="flex items-center space-x-2.5">
              <div className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[11px] font-bold flex items-center space-x-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>HD Encrypted</span>
              </div>
              <div className="px-2.5 py-1 rounded-full bg-white/10 text-white text-[11px] font-mono font-bold">
                ● {formatTimer(callSeconds)}
              </div>
              {lastLatencyMs && (
                <div className="hidden sm:flex px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-200 text-[10px] font-bold items-center space-x-1">
                  <Zap className="w-3 h-3" />
                  <span>{lastLatencyMs}ms AI</span>
                </div>
              )}
            </div>

            {/* Patient Vitals HUD */}
            {latestVitals && (
              <div className="flex items-center space-x-2 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full border border-slate-700 text-[10px] text-slate-300">
                <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span>{currentUser?.name?.split(' ')[0]}:</span>
                <strong className="text-white">BP {latestVitals.systolicBP}/{latestVitals.diastolicBP}</strong>
                <span>•</span>
                <strong className="text-emerald-300">SpO₂ {latestVitals.spo2}%</strong>
              </div>
            )}
          </div>

          {/* Center Stage: Virtual AI Doctor Portrait */}
          <div className="flex-1 flex flex-col items-center justify-center relative px-4 py-2">
            {/* Subtle ECG Grid Backdrop */}
            <div
              className="absolute inset-0 opacity-10 pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #38bdf8 1px, transparent 1px), linear-gradient(to bottom, #38bdf8 1px, transparent 1px)',
                backgroundSize: '36px 36px'
              }}
            />

            <VirtualDoctorAvatar
              doctor={selectedDoctor}
              isSpeaking={isSpeaking}
              isListening={isListening}
              isThinking={isThinking}
              mouthLevel={mouthLevel}
              isBlinking={isBlinking}
            />

            <div className="mt-3 text-center z-10">
              <h2 className="text-lg font-extrabold text-white tracking-tight">{selectedDoctor.name}</h2>
              <p className="text-xs text-emerald-300 font-medium">{selectedDoctor.credentials}</p>
            </div>

            {/* Status Indicator Pill + Live Mic Waveform */}
            <div className="mt-2 z-10 flex flex-col items-center space-y-2">
              {isListening ? (
                <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-sky-500/20 border border-sky-400 text-sky-100 text-xs font-bold">
                  <Radio className="w-3.5 h-3.5 text-sky-300 animate-pulse" />
                  <span>Listening... Speak naturally</span>
                  <div className="flex items-end space-x-0.5 h-3.5 pl-1">
                    {[0.4, 0.8, 1, 0.7, 0.5].map((m, i) => (
                      <span
                        key={i}
                        className="w-1 bg-sky-300 rounded-full transition-all duration-75"
                        style={{ height: `${Math.max(3, Math.round((audioLevel / 100) * 14 * m + 3))}px` }}
                      />
                    ))}
                  </div>
                </div>
              ) : isTranscribing ? (
                <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-500/25 border border-indigo-400 text-indigo-200 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                  <span>Whisper AI transcribing your voice...</span>
                </span>
              ) : isThinking ? (
                <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400 text-amber-200 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                  <span>Analyzing clinical presentation...</span>
                </span>
              ) : null}

              {voiceError && (
                <div className="px-3 py-1 rounded-xl bg-red-900/80 border border-red-400/60 text-red-100 text-[11px] font-semibold flex items-center space-x-2">
                  <span>{voiceError}</span>
                  <button onClick={() => setVoiceError('')} className="underline text-white">Dismiss</button>
                </div>
              )}
            </div>

            {/* Patient Self-View Picture-in-Picture (PiP) */}
            <div className="absolute bottom-24 right-4 w-28 h-36 sm:w-36 sm:h-44 rounded-2xl overflow-hidden border-2 border-slate-600 shadow-2xl bg-slate-900 z-20">
              {cameraOn ? (
                <video
                  ref={patientVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800 text-slate-400">
                  <VideoOff className="w-6 h-6 mb-1" />
                  <span className="text-[10px] font-semibold">Camera Off</span>
                </div>
              )}
              <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between px-2 py-0.5 rounded-lg bg-slate-950/75 text-[9px] font-bold text-white">
                <span className="truncate">{currentUser?.name?.split(' ')[0] || 'You'}</span>
                {isListening && <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />}
              </div>
            </div>
          </div>

          {/* Live Subtitles / Closed Captions */}
          {liveCaption && (
            <div className="mx-4 mb-2 px-4 py-2.5 rounded-2xl bg-slate-900/85 backdrop-blur-md border border-slate-700/80 text-center z-10">
              <p className="text-xs text-slate-100 leading-relaxed line-clamp-3">
                <span className="text-emerald-400 font-bold mr-1.5">{selectedDoctor.name.split(' ')[1]}:</span>
                "{liveCaption}"
              </p>
            </div>
          )}

          {/* Bottom Video Call Control Dock */}
          <div className="p-4 bg-slate-900/95 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 z-20">
            <div className="flex items-center space-x-2">
              {/* Speak / Mic Button */}
              <button
                onClick={toggleListening}
                disabled={isTranscribing || isThinking}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all shadow-lg ${
                  isListening
                    ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse ring-4 ring-red-500/30'
                    : isTranscribing
                    ? 'bg-indigo-600 text-white opacity-80'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isListening ? 'Send Voice' : isTranscribing ? 'Transcribing...' : 'Talk to Doctor'}</span>
              </button>

              {/* Toggle Camera */}
              <button
                onClick={() => setCameraOn(!cameraOn)}
                className={`p-2.5 rounded-2xl border transition-colors ${
                  cameraOn
                    ? 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
                    : 'bg-red-900/50 border-red-700 text-red-200'
                }`}
                title={cameraOn ? 'Turn Camera Off' : 'Turn Camera On'}
              >
                {cameraOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
              </button>

              {/* Toggle Doctor Audio */}
              <button
                onClick={() => {
                  const nextMuted = !speakerMuted;
                  setSpeakerMuted(nextMuted);
                  if (nextMuted) {
                    window.speechSynthesis?.cancel();
                    setIsSpeaking(false);
                  }
                }}
                className={`p-2.5 rounded-2xl border transition-colors ${
                  !speakerMuted
                    ? 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
                    : 'bg-amber-900/50 border-amber-700 text-amber-200'
                }`}
                title={speakerMuted ? 'Unmute AI Doctor Voice' : 'Mute AI Doctor Voice'}
              >
                {speakerMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              {/* End Call */}
              <button
                onClick={() => {
                  window.speechSynthesis?.cancel();
                  setCallActive(false);
                }}
                className="p-2.5 rounded-2xl bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-600/40 transition-colors"
                title="End Video Consultation"
              >
                <PhoneOff className="w-4 h-4" />
              </button>
            </div>

            {/* Connect to Real Human Specialist CTA */}
            <button
              onClick={() => onConnectHumanDoctor(clinicalNotes.recommendedSpecialist, clinicalNotes.chiefComplaint)}
              className={`px-3.5 py-2.5 rounded-2xl text-xs font-extrabold transition-all flex items-center space-x-1.5 shadow-lg ${
                escalationSuggested
                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 animate-bounce'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
            >
              <Stethoscope className="w-4 h-4" />
              <span>Connect to Real Doctor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* RIGHT: Live Transcript & Real-Time Clinical SOAP Notes (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col h-[560px] overflow-hidden">
          
          {/* Panel Tabs */}
          <div className="p-2 bg-slate-50 border-b border-slate-200 grid grid-cols-2 gap-1.5">
            <button
              onClick={() => setRightTab('transcript')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition-all ${
                rightTab === 'transcript'
                  ? 'bg-white text-emerald-800 shadow-sm border border-slate-200'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Live Consultation Chat</span>
            </button>

            <button
              onClick={() => setRightTab('notes')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition-all ${
                rightTab === 'notes'
                  ? 'bg-white text-indigo-800 shadow-sm border border-slate-200'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Live Clinical Notes & Rx</span>
            </button>
          </div>

          {/* TAB 1: Live Transcript & Quick Reply Input */}
          {rightTab === 'transcript' ? (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/40">
                {transcript.map((item, idx) => (
                  <div key={idx} className={`flex flex-col ${item.sender === 'patient' ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[88%] p-3 rounded-2xl text-xs leading-relaxed shadow-sm ${
                        item.sender === 'patient'
                          ? 'bg-indigo-600 text-white rounded-tr-sm'
                          : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 mb-1 text-[10px] opacity-75 font-bold">
                        <span>{item.sender === 'patient' ? (currentUser?.name?.split(' ')[0] || 'You') : selectedDoctor.name}</span>
                        <span>{item.time}</span>
                      </div>
                      <p>{item.text}</p>
                    </div>
                  </div>
                ))}
                <div ref={transcriptEndRef} />
              </div>

              {/* Follow-up Quick Reply Chips */}
              <div className="px-3 py-2 bg-slate-50 border-t border-slate-100 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Tap Quick Reply or Speak with Mic:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {followUpOptions.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendPatientMessage(opt)}
                      disabled={isThinking}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-50 font-semibold transition-colors text-left"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Typed Input Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendPatientMessage();
                }}
                className="p-3 bg-white border-t border-slate-200 flex items-center space-x-2"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type or click 'Talk to Doctor' to speak..."
                  className="flex-1 p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || isThinking}
                  className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            /* TAB 2: Live Auto-Generated Clinical Notes & Prescription */
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {escalationSuggested && (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-2xl flex items-start space-x-2.5 text-xs text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-bold block">Specialist Evaluation Recommended</strong>
                    <span className="text-[11px]">
                      {selectedDoctor.name} recommends connecting with a human <strong>{clinicalNotes.recommendedSpecialist}</strong> for confirmatory review.
                    </span>
                  </div>
                </div>
              )}

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Live Triage Summary</span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold">
                    {clinicalNotes.urgencyLevel}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-500">Chief Complaint:</span>
                  <p className="text-xs font-semibold text-slate-800">{clinicalNotes.chiefComplaint}</p>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-500">Clinical Impression:</span>
                  <p className="text-xs font-bold text-emerald-800">{clinicalNotes.suspectedCondition}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-slate-700">Recommended Lab / Diagnostic Checks</h4>
                <ul className="space-y-1">
                  {(clinicalNotes.suggestedTests || []).map((test, i) => (
                    <li key={i} className="text-xs text-slate-700 bg-blue-50/70 border border-blue-100 px-3 py-1.5 rounded-xl flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                      <span>{test}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-slate-700">Supportive Care & Medication Guidance</h4>
                <ul className="space-y-1">
                  {(clinicalNotes.suggestedPrescription || []).map((med, i) => (
                    <li key={i} className="text-xs text-slate-700 bg-emerald-50/70 border border-emerald-100 px-3 py-1.5 rounded-xl flex items-center space-x-2">
                      <Pill className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                      <span>{med}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 space-y-2">
                <button
                  onClick={downloadCallReportPDF}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center justify-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Video Call Summary (PDF)</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onOrderMedicines(clinicalNotes.suggestedPrescription?.[0]?.split(' ')[0] || '')}
                    className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5"
                  >
                    <Pill className="w-3.5 h-3.5" />
                    <span>10-Min Meds</span>
                  </button>

                  <button
                    onClick={() => onConnectHumanDoctor(clinicalNotes.recommendedSpecialist, clinicalNotes.chiefComplaint)}
                    className="py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Human Doctor</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
