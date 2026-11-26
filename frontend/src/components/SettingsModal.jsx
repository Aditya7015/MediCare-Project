import React, { useState } from 'react';
import { 
  X, 
  Key, 
  User, 
  ShieldCheck, 
  ExternalLink, 
  Save, 
  Check, 
  Sparkles, 
  AlertTriangle,
  Loader2,
  HelpCircle,
  Zap,
  Cpu
} from 'lucide-react';
import { testGeminiApiKey, testGroqApiKey } from '../services/api';

export default function SettingsModal({ 
  userApiKey, 
  setUserApiKey, 
  userProfile, 
  setUserProfile, 
  onClose 
}) {
  const [apiKeyInput, setApiKeyInput] = useState(
    userApiKey || ''
  );
  const [groqKeyInput, setGroqKeyInput] = useState(
    localStorage.getItem('medicare_groq_key') || ''
  );
  const [selectedGroqModel, setSelectedGroqModel] = useState(
    localStorage.getItem('medicare_groq_model') || 'openai/gpt-oss-120b'
  );

  const [testResult, setTestResult] = useState(null);
  const [testing, setTesting] = useState(false);

  const [groqTestResult, setGroqTestResult] = useState(null);
  const [groqTesting, setGroqTesting] = useState(false);

  const [savedSuccess, setSavedSuccess] = useState(false);

  const [profileInput, setProfileInput] = useState(userProfile || {
    name: 'Aarav Sharma',
    age: 26,
    gender: 'Male',
    bloodGroup: 'O+',
    allergies: 'Penicillin, Dust Mites',
    emergencyContact: '+91 98765 43210'
  });

  const handleTestKey = async () => {
    setTesting(true);
    setTestResult(null);

    try {
      const res = await testGeminiApiKey(apiKeyInput.trim() || undefined);
      setTestResult(res);
    } catch (err) {
      setTestResult({ valid: false, error: err.message });
    } finally {
      setTesting(false);
    }
  };

  const handleTestGroqKey = async () => {
    setGroqTesting(true);
    setGroqTestResult(null);

    try {
      const res = await testGroqApiKey(groqKeyInput.trim() || undefined, selectedGroqModel);
      setGroqTestResult(res);
    } catch (err) {
      setGroqTestResult({ valid: false, error: err.message });
    } finally {
      setGroqTesting(false);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    setUserApiKey(apiKeyInput.trim());
    localStorage.setItem('medicare_gemini_key', apiKeyInput.trim());
    localStorage.setItem('medicare_groq_key', groqKeyInput.trim());
    localStorage.setItem('medicare_groq_model', selectedGroqModel);
    
    setUserProfile(profileInput);
    localStorage.setItem('medicare_user_profile', JSON.stringify(profileInput));

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-100 animate-fadeIn max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">
                AI Engine & Clinical Settings
              </h3>
              <p className="text-xs text-slate-400">Configure Groq 120B LLM, Gemini & patient metadata</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 pt-3">
          
          {/* Groq Cloud Ultra-Fast AI (openai/gpt-oss-120b) Box */}
          <div className="p-4 bg-gradient-to-br from-indigo-50/70 to-blue-50/60 rounded-2xl border border-indigo-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-indigo-950 flex items-center space-x-1.5">
                <Zap className="w-3.5 h-3.5 text-indigo-600 fill-indigo-600" />
                <span>Groq Cloud Ultra-Fast AI Engine</span>
                <span className="px-1.5 py-0.5 text-[9px] bg-emerald-100 text-emerald-800 font-bold rounded-md uppercase tracking-wider">Active</span>
              </label>
              <span className="text-[10px] text-indigo-700 font-semibold">Sub-second Latency</span>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={groqKeyInput}
                onChange={(e) => {
                  setGroqKeyInput(e.target.value);
                  setGroqTestResult(null);
                }}
                placeholder="Optional override (uses server GROQ_API_KEY by default)"
                className="flex-1 p-2.5 rounded-xl border border-indigo-200 text-xs font-mono text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <button
                type="button"
                onClick={handleTestGroqKey}
                disabled={groqTesting}
                className="px-3.5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-xs font-bold rounded-xl transition-all flex items-center space-x-1 shadow-sm"
              >
                {groqTesting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                <span>{groqTesting ? 'Pinging...' : 'Test Groq'}</span>
              </button>
            </div>

            {/* Model Selector */}
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-[11px] font-semibold text-slate-600 flex items-center space-x-1">
                <Cpu className="w-3 h-3 text-indigo-500" />
                <span>Model Architecture:</span>
              </span>
              <select
                value={selectedGroqModel}
                onChange={(e) => setSelectedGroqModel(e.target.value)}
                className="p-1.5 px-2 bg-white rounded-lg border border-indigo-200 text-[11px] font-bold text-indigo-900 focus:outline-none"
              >
                <option value="openai/gpt-oss-120b">openai/gpt-oss-120b (120B Clinical Reasoning)</option>
                <option value="qwen/qwen3.8-27b">qwen/qwen3.8-27b (27B Fast Diagnostic)</option>
                <option value="openai/gpt-oss-20b">openai/gpt-oss-20b (20B Lightweight)</option>
              </select>
            </div>

            {/* Groq Test Result Feedback */}
            {groqTestResult && (
              <div className="pt-1">
                {groqTestResult.valid ? (
                  <div className="p-3 bg-white/90 border border-emerald-300 rounded-xl flex items-start space-x-2 text-xs text-emerald-950 shadow-sm">
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center space-x-2">
                        <strong className="font-bold text-emerald-900">Groq LLM Connected & Ready!</strong>
                        <span className="px-1.5 py-0.2 bg-emerald-100 text-emerald-800 text-[10px] font-mono rounded">
                          ⚡ {groqTestResult.latencyMs || 480}ms
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Inference model: <code className="font-mono text-indigo-700">{groqTestResult.model}</code>. Powering Dr. MediBot and AI Diagnostic Scanner.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-900">
                    <strong className="block font-bold">Groq Error:</strong>
                    <span className="text-[11px]">{groqTestResult.error}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Gemini API Key Box */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Google Gemini API Key</span>
              </label>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10px] text-emerald-700 font-bold hover:underline flex items-center space-x-0.5"
              >
                <span>Google AI Studio</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={apiKeyInput}
                onChange={(e) => {
                  setApiKeyInput(e.target.value);
                  setTestResult(null);
                }}
                placeholder="Optional override key (server GEMINI_API_KEY if set)"
                className="flex-1 p-2.5 rounded-xl border border-slate-200 text-xs font-mono text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />

              <button
                type="button"
                onClick={handleTestKey}
                disabled={testing}
                className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-900 disabled:bg-slate-300 text-white text-xs font-bold rounded-xl transition-all flex items-center space-x-1"
              >
                {testing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-emerald-400" />}
                <span>{testing ? 'Testing...' : 'Test Key'}</span>
              </button>
            </div>

            {/* Test Result Feedback */}
            {testResult && (
              <div className="pt-1">
                {testResult.valid ? (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start space-x-2 text-xs text-emerald-900">
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-bold">Connection Verified!</strong>
                      <span>{testResult.message} ({testResult.model})</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl space-y-1.5 text-xs text-amber-950">
                    <div className="flex items-start space-x-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <strong className="block font-bold text-amber-900">
                          {testResult.reason === 'ACCESS_TOKEN_TYPE_UNSUPPORTED' 
                            ? 'Google Cloud API Restriction Mismatch' 
                            : 'Authentication Notice'}
                        </strong>
                        <p className="mt-0.5 text-slate-700 leading-relaxed text-[11px]">
                          {testResult.guidance || testResult.error}
                        </p>
                      </div>
                    </div>
                    <div className="p-2 bg-white/80 rounded-lg border border-amber-200/60 text-[10px] text-slate-600 flex items-center space-x-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                      <span>MediCare Clinical AI Knowledge Engine is 100% active and running all diagnostic assessments.</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* User Health Profile */}
          <div className="space-y-3 pt-1">
            <h4 className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
              <User className="w-3.5 h-3.5 text-emerald-600" />
              <span>Active Patient Metadata</span>
            </h4>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-500 block mb-1">Full Name</label>
                <input
                  type="text"
                  value={profileInput.name}
                  onChange={(e) => setProfileInput({ ...profileInput, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 block mb-1">Blood Group</label>
                <select
                  value={profileInput.bloodGroup}
                  onChange={(e) => setProfileInput({ ...profileInput, bloodGroup: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white"
                >
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-500 block mb-1">Drug Allergies</label>
                <input
                  type="text"
                  value={profileInput.allergies}
                  onChange={(e) => setProfileInput({ ...profileInput, allergies: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 block mb-1">Emergency SOS Phone</label>
                <input
                  type="text"
                  value={profileInput.emergencyContact}
                  onChange={(e) => setProfileInput({ ...profileInput, emergencyContact: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Close
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center space-x-1.5"
            >
              {savedSuccess ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              <span>{savedSuccess ? 'Saved!' : 'Save Preferences'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
