import React, { useState, useEffect, useRef } from 'react';
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  PhoneOff, 
  MessageSquare, 
  FileText, 
  ShieldCheck, 
  Sparkles,
  Send,
  Download,
  Clock
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { completeConsultation } from '../services/api';

export default function VideoConsultationRoom({ appointment, onClose }) {
  const [cameraActive, setCameraActive] = useState(true);
  const [micActive, setMicActive] = useState(true);
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'prescription'
  
  // Timer (15 minutes)
  const [secondsRemaining, setSecondsRemaining] = useState(15 * 60);

  // Chat messages
  const [chatMessages, setChatMessages] = useState([
    { sender: 'doctor', text: `Hello ${appointment.patientName}! I am ${appointment.doctorName}. How can I assist you today?`, time: '11:30 AM' },
    { sender: 'patient', text: appointment.symptoms || 'Hello Doctor, I wanted a review of my recent symptoms.', time: '11:31 AM' },
    { sender: 'doctor', text: 'Understood. Please let me know if you have been experiencing any chest pain or difficulty breathing.', time: '11:31 AM' }
  ]);
  const [chatInput, setChatInput] = useState('');

  // Doctor Prescription Pad
  const [prescriptionData, setPrescriptionData] = useState({
    diagnosis: appointment.symptoms || 'Acute Symptomatic Viral Illness',
    medicines: [
      'Tab. Paracetamol 650mg - 1 tablet thrice daily after food (3 days)',
      'Tab. Cetirizine 10mg - 1 tablet at bedtime (3 days)',
      'Syp. Honitus Herbal Cough Syrup - 10ml thrice daily'
    ],
    advice: 'Drink warm water frequently, take adequate rest, avoid cold fluids. Review in 3 days if fever persists.'
  });

  const userVideoRef = useRef(null);
  const streamRef = useRef(null);

  // Initialize user webcam
  useEffect(() => {
    let localStream = null;

    async function startCamera() {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          localStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
          });
          streamRef.current = localStream;
          if (userVideoRef.current) {
            userVideoRef.current.srcObject = localStream;
          }
        }
      } catch (err) {
        console.warn('Webcam permission not granted or camera unavailable:', err.message);
      }
    }

    startCamera();

    // Consultation countdown timer
    const interval = setInterval(() => {
      setSecondsRemaining(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => {
      clearInterval(interval);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const toggleCamera = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setCameraActive(videoTrack.enabled);
      }
    } else {
      setCameraActive(!cameraActive);
    }
  };

  const toggleMic = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setMicActive(audioTrack.enabled);
      }
    } else {
      setMicActive(!micActive);
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const newMsg = {
      sender: 'patient',
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, newMsg]);
    setChatInput('');

    // Simulated instant doctor reply
    setTimeout(() => {
      setChatMessages(prev => [
        ...prev,
        {
          sender: 'doctor',
          text: 'Thank you for updating me. I have documented this and updated your clinical prescription.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1500);
  };

  const formatTimer = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndCall = async () => {
    try {
      await completeConsultation(appointment.id, prescriptionData);
    } catch (e) {
      console.warn(e);
    }
    downloadPrescriptionPDF();
    onClose();
  };

  const downloadPrescriptionPDF = () => {
    const doc = new jsPDF();

    // Doctor Letterhead
    doc.setFillColor(15, 118, 110);
    doc.rect(0, 0, 210, 32, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(appointment.doctorName, 14, 16);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`${appointment.doctorSpecialty} • ${appointment.hospital || 'MediCare Telehealth'}`, 14, 25);

    // Patient Info
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`Patient: ${appointment.patientName} (${appointment.patientAge || '26'} Y)`, 14, 45);
    doc.setFont('helvetica', 'normal');
    doc.text(`Consultation Date: ${new Date().toLocaleDateString()} | Room: ${appointment.roomId || 'MED-ROOM-ONLINE'}`, 14, 52);

    doc.line(14, 57, 196, 57);

    // Diagnosis
    doc.setFont('helvetica', 'bold');
    doc.text('Primary Clinical Assessment / Diagnosis:', 14, 68);
    doc.setFont('helvetica', 'normal');
    doc.text(prescriptionData.diagnosis, 14, 76);

    // Rx Medicines
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 118, 110);
    doc.text('Rx - Prescribed Medications:', 14, 92);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);

    let y = 102;
    prescriptionData.medicines.forEach((med, idx) => {
      doc.text(`${idx + 1}. ${med}`, 18, y);
      y += 8;
    });

    // Advice
    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.text('Doctor Clinical Advice & Precautions:', 14, y);
    y += 7;
    doc.setFont('helvetica', 'normal');
    const adviceSplit = doc.splitTextToSize(prescriptionData.advice, 175);
    doc.text(adviceSplit, 14, y);

    // Digital Signature
    doc.setFont('helvetica', 'bold');
    doc.text(`Digitally Signed: ${appointment.doctorName}`, 130, 240);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.text('Verified Telehealth Digital Signature', 130, 246);

    doc.save(`Prescription_${appointment.patientName.replace(/ /g, '_')}.pdf`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col animate-fadeIn">
      
      {/* Top Telehealth Bar */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between text-white">
        <div className="flex items-center space-x-3">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
          <div>
            <h2 className="text-sm font-bold flex items-center space-x-1.5">
              <span>HD Video Consultation</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-900 text-emerald-300 border border-emerald-700">
                End-to-End Encrypted
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              With {appointment.doctorName} ({appointment.doctorSpecialty})
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5 px-3 py-1 bg-slate-800 rounded-lg text-xs font-mono font-bold text-emerald-400 border border-slate-700">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTimer(secondsRemaining)}</span>
          </div>

          <button
            onClick={downloadPrescriptionPDF}
            className="hidden sm:flex items-center space-x-1 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg text-slate-300 border border-slate-700"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Rx</span>
          </button>
        </div>
      </div>

      {/* Main Video & Side Panel Area */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        
        {/* Video Canvas Area */}
        <div className="flex-1 bg-slate-950 relative flex items-center justify-center p-3 sm:p-4">
          
          {/* Main Remote Stream (Doctor Video Stream Simulation) */}
          <div className="w-full h-full max-h-[75vh] bg-slate-900 rounded-3xl overflow-hidden relative border border-slate-800 flex items-center justify-center shadow-2xl">
            <img
              src={appointment.doctorAvatar}
              alt={appointment.doctorName}
              className="w-full h-full object-cover filter brightness-95"
            />
            
            {/* Doctor Info Pill */}
            <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/10 flex items-center space-x-2 text-white">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-bold">{appointment.doctorName}</span>
              <span className="text-[10px] text-emerald-400 font-semibold">• Speaking</span>
            </div>

            {/* Doctor Audio Waves Animation */}
            <div className="absolute bottom-4 left-4 flex items-center space-x-1 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
              <div className="w-1 bg-emerald-400 rounded-full h-3 animate-bounce"></div>
              <div className="w-1 bg-emerald-400 rounded-full h-5 animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-1 bg-emerald-400 rounded-full h-2 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <span className="text-[10px] text-slate-300 font-medium ml-1">Live Audio</span>
            </div>
          </div>

          {/* User Self Video Preview (Picture-in-Picture) */}
          <div className="absolute bottom-6 right-6 w-32 sm:w-44 h-24 sm:h-32 bg-slate-800 rounded-2xl overflow-hidden border-2 border-emerald-500/80 shadow-2xl">
            {cameraActive ? (
              <video
                ref={userVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover transform -scale-x-100"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-slate-400">
                <VideoOff className="w-6 h-6 mb-1" />
                <span className="text-[10px]">Camera Off</span>
              </div>
            )}
            <div className="absolute bottom-1 left-2 text-[9px] font-bold text-white bg-slate-900/70 px-1.5 py-0.5 rounded">
              You (Patient)
            </div>
          </div>

          {/* Bottom Floating Control Bar */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex items-center space-x-3 bg-slate-900/90 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10 shadow-2xl">
            {/* Toggle Mic */}
            <button
              onClick={toggleMic}
              className={`p-3 rounded-xl transition-colors ${
                micActive ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-red-600 text-white'
              }`}
              title={micActive ? 'Mute Mic' : 'Unmute Mic'}
            >
              {micActive ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            </button>

            {/* Toggle Camera */}
            <button
              onClick={toggleCamera}
              className={`p-3 rounded-xl transition-colors ${
                cameraActive ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-red-600 text-white'
              }`}
              title={cameraActive ? 'Turn Off Camera' : 'Turn On Camera'}
            >
              {cameraActive ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
            </button>

            {/* End Call Button */}
            <button
              onClick={handleEndCall}
              className="px-5 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl flex items-center space-x-2 transition-transform hover:scale-105 shadow-lg shadow-red-600/30"
            >
              <PhoneOff className="w-4 h-4" />
              <span>End & Get Rx</span>
            </button>
          </div>

        </div>

        {/* Side Panel: In-Call Chat & Prescription */}
        <div className="w-full lg:w-96 bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col h-64 lg:h-auto">
          
          {/* Tabs */}
          <div className="flex border-b border-slate-800">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex-1 py-3 text-xs font-bold border-b-2 transition-colors flex items-center justify-center space-x-1.5 ${
                activeTab === 'chat'
                  ? 'border-emerald-500 text-emerald-400 bg-slate-800/40'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Consultation Chat</span>
            </button>

            <button
              onClick={() => setActiveTab('prescription')}
              className={`flex-1 py-3 text-xs font-bold border-b-2 transition-colors flex items-center justify-center space-x-1.5 ${
                activeTab === 'prescription'
                  ? 'border-emerald-500 text-emerald-400 bg-slate-800/40'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Digital Rx Pad</span>
            </button>
          </div>

          {/* TAB 1: Chat */}
          {activeTab === 'chat' && (
            <div className="flex-1 flex flex-col justify-between p-3 overflow-hidden">
              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${msg.sender === 'patient' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl p-2.5 text-xs ${
                        msg.sender === 'patient'
                          ? 'bg-emerald-600 text-white rounded-br-none'
                          : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-bl-none'
                      }`}
                    >
                      <p>{msg.text}</p>
                    </div>
                    <span className="text-[10px] text-slate-500 mt-0.5 px-1">{msg.time}</span>
                  </div>
                ))}
              </div>

              {/* Chat Input */}
              <form onSubmit={sendMessage} className="mt-2 flex items-center space-x-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Type a message to the doctor..."
                  className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: Digital Prescription Pad */}
          {activeTab === 'prescription' && (
            <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs">
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="text-[10px] font-bold text-slate-400 block mb-1">Diagnosis</span>
                <p className="font-semibold text-emerald-400">{prescriptionData.diagnosis}</p>
              </div>

              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="text-[10px] font-bold text-slate-400 block mb-1.5">Prescribed Medicines</span>
                <ul className="space-y-1.5 text-slate-300">
                  {prescriptionData.medicines.map((m, idx) => (
                    <li key={idx} className="flex items-start space-x-1.5">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="text-[10px] font-bold text-slate-400 block mb-1">Doctor Advice</span>
                <p className="text-slate-300 leading-relaxed">{prescriptionData.advice}</p>
              </div>

              <button
                onClick={downloadPrescriptionPDF}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center justify-center space-x-1.5 shadow-md"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save Digital Prescription (PDF)</span>
              </button>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
