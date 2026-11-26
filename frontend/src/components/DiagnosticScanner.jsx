import React, { useState, useRef, useEffect } from 'react';
import { 
  UploadCloud, 
  FileText, 
  Mic, 
  MicOff, 
  HelpCircle, 
  Sparkles, 
  Loader2, 
  AlertCircle,
  FileCheck,
  RefreshCw,
  Send
} from 'lucide-react';
import { uploadMedicalReport, diagnosePatient } from '../services/api';
import { useVoiceRecorder } from '../utils/useVoiceRecorder';
import DiagnosisResultCard from './DiagnosisResultCard';
import SymptomWizardModal from './SymptomWizardModal';
import InteractiveBodyMap from './InteractiveBodyMap';
import { Crosshair } from 'lucide-react';

// Sample demo reports for quick presentation
const DEMO_REPORTS = [
  {
    title: 'Diabetic & Metabolic Panel (Lab Report)',
    badge: 'Type 2 Diabetes Markers',
    content: `METROPOLITAN PATHOLOGY & CLINICAL LABORATORIES
PATIENT LAB REPORT: DIABETIC & METABOLIC COMPREHENSIVE PANEL
Patient: Rajesh Verma | Age: 46 Y | Male | Sample ID: MP-98234-L

Fasting Blood Glucose: 168.0 mg/dL (Ref: 70.0 - 99.0) [HIGH]
Post-Prandial Glucose: 245.5 mg/dL (Ref: 90.0 - 140.0) [HIGH]
HbA1c: 8.4 % (Ref: 4.0 - 5.6) [HIGH]
Total Cholesterol: 220.0 mg/dL (Ref: 125.0 - 200.0) [HIGH]
Triglycerides: 185.0 mg/dL (Ref: 50.0 - 150.0) [HIGH]
Systolic Blood Pressure: 138.0 mmHg (Ref: 90.0 - 120.0) [HIGH]
Diastolic Blood Pressure: 88.0 mmHg (Ref: 60.0 - 80.0) [HIGH]

Findings: Chronic hyperglycemia with marked glycosylated hemoglobin elevation.`
  },
  {
    title: 'Complete Blood Count (CBC) Panel',
    badge: 'Anemia & Iron Markers',
    content: `METROPOLITAN PATHOLOGY & CLINICAL LABORATORIES
COMPLETE BLOOD COUNT & HEMATOLOGY PANEL
Patient: Meera Sengupta | Age: 27 Y | Female | Sample ID: MP-10492-H

Hemoglobin: 9.2 g/dL (Ref: 12.0 - 15.5) [LOW]
WBC: 6200 /mcL (Ref: 4500 - 11000) [NORMAL]
Platelet Count: 210000 /mcL (Ref: 150000 - 450000) [NORMAL]
Total Cholesterol: 160.0 mg/dL (Ref: 125.0 - 200.0) [NORMAL]
TSH: 2.8 mIU/L (Ref: 0.4 - 4.5) [NORMAL]

Findings: Microcytic hypochromic indices suggesting iron deficiency anemia.`
  }
];

export default function DiagnosticScanner({ 
  onBookDoctor, 
  onOrderMedicines, 
  userApiKey 
}) {
  const [activeMode, setActiveMode] = useState('upload'); // 'upload' | 'voice' | 'text'
  const [selectedFile, setSelectedFile] = useState(null);
  const [reportText, setReportText] = useState('');
  const [symptomsInput, setSymptomsInput] = useState('');
  
  // Voice Recording state (Groq Whisper Live Capture)
  const [voiceTranscript, setVoiceTranscript] = useState('');

  // Guided questionnaire modal
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  // Analysis / Result state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [diagnosisResult, setDiagnosisResult] = useState(null);
  const [extractedBiomarkers, setExtractedBiomarkers] = useState([]);

  const {
    isRecording,
    isTranscribing,
    audioLevel,
    voiceError,
    setVoiceError,
    toggleRecording
  } = useVoiceRecorder({
    apiKey: userApiKey,
    autoSilenceStop: true,
    onTranscript: (spokenText) => {
      setVoiceTranscript((prev) => {
        const combined = prev ? `${prev.trim()} ${spokenText}` : spokenText;
        setSymptomsInput(combined);
        return combined;
      });
    }
  });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      // If it's a text file, preview it
      if (file.type.includes('text') || file.name.endsWith('.txt')) {
        const reader = new FileReader();
        reader.onload = (re) => setReportText(re.target.result);
        reader.readAsText(file);
      }
    }
  };

  const loadDemoReport = (demo) => {
    setSelectedFile(null);
    setReportText(demo.content);
    setSymptomsInput('Patient undergoing routine follow-up clinical examination.');
  };

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    setDiagnosisResult(null);

    try {
      if (selectedFile || reportText.trim()) {
        // Upload / parse report
        const res = await uploadMedicalReport(
          selectedFile, 
          reportText, 
          symptomsInput || voiceTranscript,
          userApiKey
        );
        if (res.extractedTextSnippet && !reportText.trim()) {
          setReportText(res.extractedTextSnippet);
        }
        setDiagnosisResult(res.diagnosis);
        setExtractedBiomarkers(res.biomarkers || []);
      } else if (symptomsInput.trim() || voiceTranscript.trim()) {
        // Pure symptom / voice diagnosis
        const res = await diagnosePatient({
          symptoms: symptomsInput || voiceTranscript,
          voiceTranscript,
          apiKey: userApiKey
        });
        setDiagnosisResult(res.diagnosis);
        setExtractedBiomarkers([]);
      } else {
        throw new Error('Please upload a report, describe symptoms, or use voice input to diagnose.');
      }
    } catch (err) {
      console.error('Diagnosis error:', err);
      setError(err.message || 'Failed to complete diagnosis');
    } finally {
      setLoading(false);
    }
  };

  const handleWizardComplete = async (wizardData) => {
    setIsWizardOpen(false);
    setLoading(true);
    setError(null);

    try {
      const symptomsSummary = `Patient (${wizardData.age}y ${wizardData.gender}): experiencing ${wizardData.symptoms?.join(', ')} for ${wizardData.duration}. Pain intensity: ${wizardData.painLevel}/10. Pre-existing: ${wizardData.medicalHistory?.join(', ') || 'None'}.`;
      setSymptomsInput(symptomsSummary);

      const res = await diagnosePatient({
        symptoms: symptomsSummary,
        questionnaire: wizardData,
        apiKey: userApiKey
      });
      setDiagnosisResult(res.diagnosis);
      setExtractedBiomarkers([]);
    } catch (err) {
      setError(err.message || 'Wizard diagnosis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Multimodal Diagnostic Engine</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Comprehensive Medical Report & Symptom Analyzer
          </h1>
          <p className="mt-2 text-sm sm:text-base text-emerald-100/90 leading-relaxed">
            Upload your pathology lab report, describe symptoms via real-time voice, or take our guided clinical assessment. Powered by Google Gemini & verified clinical protocols.
          </p>
        </div>
      </div>

      {/* Input Mode Selector Bar */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap gap-2">
        <button
          onClick={() => setActiveMode('upload')}
          className={`flex-1 min-w-[140px] flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeMode === 'upload'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload Lab Report</span>
        </button>

        <button
          onClick={() => setActiveMode('bodymap')}
          className={`flex-1 min-w-[140px] flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeMode === 'bodymap'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Crosshair className="w-4 h-4" />
          <span>Body Map Hotspots</span>
        </button>

        <button
          onClick={() => setActiveMode('voice')}
          className={`flex-1 min-w-[140px] flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeMode === 'voice'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Mic className="w-4 h-4" />
          <span>Voice Consultation</span>
        </button>

        <button
          onClick={() => setActiveMode('text')}
          className={`flex-1 min-w-[140px] flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeMode === 'text'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Text Symptoms</span>
        </button>

        <button
          onClick={() => setIsWizardOpen(true)}
          className="flex items-center space-x-1.5 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 transition-colors"
        >
          <HelpCircle className="w-4 h-4" />
          <span>5-Step Guided Wizard</span>
        </button>
      </div>

      {/* Main Interactive Work Area */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
        
        {/* MODE 1: Report Upload */}
        {activeMode === 'upload' && (
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-bold text-slate-800 mb-1">
                Upload Pathology / Blood Test / Radiology Report
              </h3>
              <p className="text-xs text-slate-500">
                Supports PDF documents, lab test exports, or text-based pathology slips (Max 10MB).
              </p>
            </div>

            {/* Drag & Drop File Box */}
            <label className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors bg-slate-50/50 hover:bg-emerald-50/20 group">
              <input
                type="file"
                accept=".pdf,.txt,.csv,image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <UploadCloud className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-700">
                {selectedFile ? selectedFile.name : 'Click to browse or drop medical report here'}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB` : 'PDF, TXT, CSV, or Image files'}
              </p>
            </label>

            {/* One-Click Demo Sample Reports */}
            <div className="pt-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                Or Quick Test with Preloaded Demo Reports:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DEMO_REPORTS.map((demo, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => loadDemoReport(demo)}
                    className="text-left p-3.5 rounded-xl border border-slate-200 hover:border-emerald-300 bg-slate-50 hover:bg-emerald-50/40 transition-all flex items-start justify-between group"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-800 group-hover:text-emerald-700">
                        {demo.title}
                      </div>
                      <span className="inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                        {demo.badge}
                      </span>
                    </div>
                    <FileCheck className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            {/* Editable Report Text Preview */}
            {reportText && (
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Report Content Preview / Extracted Data:
                </label>
                <textarea
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  rows={4}
                  className="w-full text-xs font-mono p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  placeholder="Paste or edit report text..."
                />
              </div>
            )}

            {/* Additional Symptoms Input */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Any additional symptoms or feeling uncomfortable? (Optional)
              </label>
              <input
                type="text"
                value={symptomsInput}
                onChange={(e) => setSymptomsInput(e.target.value)}
                placeholder="e.g. Extreme thirst, frequent urination at night, fatigue..."
                className="w-full text-xs sm:text-sm p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* MODE: Interactive Anatomical Body Map */}
        {activeMode === 'bodymap' && (
          <InteractiveBodyMap
            onApplySymptoms={(symptomsString) => {
              setSymptomsInput(symptomsString);
              setActiveMode('text');
            }}
          />
        )}

        {/* MODE 2: Voice Input */}
        {activeMode === 'voice' && (
          <div className="space-y-6 text-center py-4">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-800">
                Interactive Voice Medical Consultation
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Press the microphone button and explain how you are feeling in natural language. Our clinical AI will transcribe and diagnose your symptoms.
              </p>
            </div>

            {/* Large Interactive Microphone Button */}
            <div className="flex flex-col items-center justify-center">
              <button
                type="button"
                onClick={toggleRecording}
                disabled={isTranscribing}
                className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-xl ${
                  isRecording
                    ? 'bg-red-500 text-white emergency-glow scale-110'
                    : isTranscribing
                    ? 'bg-indigo-600 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/30 hover:scale-105'
                }`}
              >
                {isTranscribing ? (
                  <Loader2 className="w-10 h-10 animate-spin" />
                ) : isRecording ? (
                  <MicOff className="w-10 h-10 animate-pulse" />
                ) : (
                  <Mic className="w-10 h-10" />
                )}
              </button>

              {/* Live Sound Bars Reacting to Microphone Input */}
              {isRecording && (
                <div className="flex items-end space-x-1.5 mt-5 h-9">
                  {[0.5, 0.9, 1, 0.75, 0.6].map((mult, idx) => (
                    <div
                      key={idx}
                      className="w-1.5 bg-red-500 rounded-full transition-all duration-75"
                      style={{ height: `${Math.max(6, Math.round((audioLevel / 100) * 32 * mult + 6))}px` }}
                    />
                  ))}
                </div>
              )}

              <p className="text-xs font-semibold text-slate-600 mt-3">
                {isTranscribing
                  ? '⚡ Whisper AI transcribing your voice...'
                  : isRecording
                  ? 'Listening... Speak clearly (auto-stops when done, or click to stop)'
                  : 'Click microphone to speak your symptoms'}
              </p>

              {voiceError && (
                <div className="mt-3 px-3.5 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{voiceError}</span>
                  <button type="button" onClick={() => setVoiceError('')} className="underline font-bold">Dismiss</button>
                </div>
              )}
            </div>

            {/* Live Voice Transcript Box */}
            <div className="text-left bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-slate-700">Real-Time Transcription:</span>
                {voiceTranscript && (
                  <button 
                    onClick={() => setVoiceTranscript('')}
                    className="text-[10px] text-slate-400 hover:text-red-500"
                  >
                    Clear
                  </button>
                )}
              </div>
              <textarea
                value={voiceTranscript}
                onChange={(e) => {
                  setVoiceTranscript(e.target.value);
                  setSymptomsInput(e.target.value);
                }}
                rows={3}
                placeholder="Your spoken words will appear here in real-time... (or you can edit manually)"
                className="w-full text-xs sm:text-sm bg-transparent border-0 focus:ring-0 p-0 text-slate-700 outline-none"
              />
            </div>
          </div>
        )}

        {/* MODE 3: Text Symptoms */}
        {activeMode === 'text' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 mb-1">
                Describe Your Symptoms & Health Concerns
              </h3>
              <p className="text-xs text-slate-500">
                Type what you are experiencing, how long it has been, and any pain or discomfort details.
              </p>
            </div>

            <textarea
              value={symptomsInput}
              onChange={(e) => setSymptomsInput(e.target.value)}
              rows={4}
              placeholder="e.g. I have been suffering from dry cough, mild fever, throat pain for 3 days, and body fatigue..."
              className="w-full text-xs sm:text-sm p-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800"
            />

            {/* Quick symptom pills */}
            <div>
              <span className="text-xs font-bold text-slate-500 block mb-2">Click to Add Common Symptoms:</span>
              <div className="flex flex-wrap gap-2">
                {[
                  'High Fever & Chills', 
                  'Continuous Cough', 
                  'Sore Throat', 
                  'Acid Reflux & Heartburn',
                  'Severe Headache',
                  'Stomach Cramps & Nausea',
                  'Joint & Muscle Pain',
                  'Excessive Thirst & Fatigue'
                ].map((symptom, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSymptomsInput(prev => prev ? `${prev}, ${symptom}` : symptom)}
                    className="text-xs px-2.5 py-1 bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-800 rounded-lg transition-colors border border-slate-200"
                  >
                    + {symptom}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Action Button & Status */}
        <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-500 text-center sm:text-left">
            {selectedFile && <span>Selected: <strong className="text-slate-700">{selectedFile.name}</strong> • </span>}
            <span>Analysis includes differential diagnosis, diet, exercise & medicines</span>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={loading || (!selectedFile && !reportText.trim() && !symptomsInput.trim() && !voiceTranscript.trim())}
            className={`w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-bold text-white transition-all flex items-center justify-center space-x-2 shadow-lg ${
              loading || (!selectedFile && !reportText.trim() && !symptomsInput.trim() && !voiceTranscript.trim())
                ? 'bg-slate-300 cursor-not-allowed shadow-none'
                : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30 hover:scale-[1.02]'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing Medical AI Engine...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Comprehensive Diagnosis</span>
              </>
            )}
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="mt-4 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

      </div>

      {/* Diagnosis Results Display */}
      {diagnosisResult && (
        <DiagnosisResultCard
          diagnosis={diagnosisResult}
          biomarkers={extractedBiomarkers}
          onBookDoctor={onBookDoctor}
          onOrderMedicines={onOrderMedicines}
        />
      )}

      {/* 5-Step Symptom Wizard Modal */}
      {isWizardOpen && (
        <SymptomWizardModal
          onClose={() => setIsWizardOpen(false)}
          onComplete={handleWizardComplete}
        />
      )}

    </div>
  );
}
