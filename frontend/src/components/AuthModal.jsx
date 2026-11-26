import React, { useState } from 'react';
import {
  HeartPulse,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Video,
  Zap,
  Phone,
  Droplet,
  AlertCircle,
  Loader2,
  X,
  CheckCircle2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { loginUser, registerUser } from '../services/api';

export default function AuthModal({ onAuthSuccess, onClose = null, isFullPage = false }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Login state
  const [loginEmail, setLoginEmail] = useState('aarav@medicare.ai');
  const [loginPassword, setLoginPassword] = useState('Demo@123');

  // Register state
  const [regData, setRegData] = useState({
    name: '',
    email: '',
    password: '',
    age: 25,
    gender: 'Male',
    bloodGroup: 'O+',
    phone: '+91 98765 43210',
    chronicConditions: '',
    allergies: ''
  });

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await loginUser({ email: loginEmail, password: loginPassword });
      onAuthSuccess(res);
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = async (email, password) => {
    setError('');
    setLoading(true);
    try {
      const res = await loginUser({ email, password });
      onAuthSuccess(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await registerUser(regData);
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      onAuthSuccess(res);
    } catch (err) {
      setError(err.message || 'Could not register account');
    } finally {
      setLoading(false);
    }
  };

  const containerClass = isFullPage
    ? 'min-h-screen bg-gradient-to-br from-slate-900 via-emerald-950 to-indigo-950 flex items-center justify-center p-4 sm:p-6'
    : 'fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto';

  return (
    <div className={containerClass}>
      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 animate-fadeIn relative">
        
        {onClose && !isFullPage && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Left Side: Brand & Live Virtual AI Doctor Showcase */}
        <div className="lg:col-span-5 bg-gradient-to-br from-emerald-700 via-teal-800 to-indigo-900 p-7 sm:p-8 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-emerald-400/15 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-indigo-400/20 rounded-full blur-3xl"></div>

          <div className="relative z-10 space-y-5">
            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-lg">
                <HeartPulse className="w-6 h-6 text-emerald-300 animate-pulse" />
              </div>
              <div>
                <span className="text-2xl font-extrabold tracking-tight block">MediCare AI 2.0</span>
                <span className="text-[11px] text-emerald-200 font-semibold">Personalized Healthcare Ecosystem</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <h2 className="text-2xl font-extrabold leading-snug">
                Your Personal AI Doctor, Vitals Lab & 10-Min Pharmacy
              </h2>
              <p className="text-xs text-emerald-100/90 leading-relaxed">
                Sign in to unlock your personalized medical vault, live face-to-face Virtual Video AI Doctor consultations, real-time vitals analytics, and instant specialist escalation.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-start space-x-3 bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/15">
                <Video className="w-5 h-5 text-amber-300 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold">Live Virtual Video AI Doctor</h4>
                  <p className="text-[11px] text-emerald-100/80">
                    Talk face-to-face with an interactive AI physician with live voice & clinical notes, or escalate to a real specialist.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3 bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/15">
                <Zap className="w-5 h-5 text-emerald-300 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold">Groq 120B Sub-Second Intelligence</h4>
                  <p className="text-[11px] text-emerald-100/80">
                    Instant medical report scanning, symptom triage, and 24/7 Dr. MediBot guidance tailored to your blood group & history.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3 bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/15">
                <ShieldCheck className="w-5 h-5 text-sky-300 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold">Encrypted Multi-User Health Vault</h4>
                  <p className="text-[11px] text-emerald-100/80">
                    Manage personal & family prescriptions, pill alarms, and emergency SOS contacts securely.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-6 mt-6 border-t border-white/15 flex items-center justify-between text-[11px] text-emerald-200">
            <span>HIPAA-Inspired Privacy Design</span>
            <span className="font-bold text-white">⚡ Live Cloud AI</span>
          </div>
        </div>

        {/* Right Side: Interactive Auth Tabs & Forms */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center max-h-[90vh] overflow-y-auto">
          
          {/* Mode Switcher */}
          <div className="flex p-1 bg-slate-100 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${
                mode === 'login'
                  ? 'bg-white text-emerald-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Sign In to Account
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${
                mode === 'register'
                  ? 'bg-white text-emerald-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Create New Patient Account
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* LOGIN FORM */}
          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">Welcome back!</h3>
                <p className="text-xs text-slate-500 mt-0.5">Sign in to access your personalized health portal.</p>
              </div>

              <div className="space-y-3 pt-1">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/20 flex items-center justify-center space-x-2 transition-all"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Sign In & Open Dashboard</span>}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>

              {/* Quick Demo Login Cards */}
              <div className="pt-4 border-t border-slate-100 space-y-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center">
                  Instant 1-Click Demo Accounts (For Live Presentation)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleQuickDemoLogin('aarav@medicare.ai', 'Demo@123')}
                    className="p-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 text-left transition-all flex items-center space-x-2.5"
                  >
                    <img
                      src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"
                      alt="Aarav"
                      className="w-8 h-8 rounded-lg object-cover"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">Aarav Sharma (26Y)</span>
                      <span className="text-[10px] text-emerald-700 font-semibold">aarav@medicare.ai</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleQuickDemoLogin('sunita@medicare.ai', 'Demo@123')}
                    className="p-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100/70 text-left transition-all flex items-center space-x-2.5"
                  >
                    <img
                      src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80"
                      alt="Sunita"
                      className="w-8 h-8 rounded-lg object-cover"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">Sunita Sharma (54Y)</span>
                      <span className="text-[10px] text-indigo-700 font-semibold">Type 2 Diabetes Profile</span>
                    </div>
                  </button>
                </div>
              </div>
            </form>
          ) : (
            /* REGISTER / SIGNUP FORM */
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">Create Your Health Account</h3>
                <p className="text-xs text-slate-500 mt-0.5">Personalizes AI Doctor diagnostics, vitals targets & drug safety checks.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Full Name *</label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      value={regData.name}
                      onChange={(e) => setRegData({ ...regData, name: e.target.value })}
                      placeholder="e.g. Priya Verma"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Email Address *</label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      required
                      value={regData.email}
                      onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                      placeholder="priya@example.com"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Password (min 6 chars) *</label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={regData.password}
                      onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                      placeholder="Create strong password"
                      className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 text-xs text-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-2 text-slate-400"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Emergency Phone</label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={regData.phone}
                      onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Age</label>
                  <input
                    type="number"
                    min="1"
                    max="110"
                    value={regData.age}
                    onChange={(e) => setRegData({ ...regData, age: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-200 text-xs text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Gender</label>
                  <select
                    value={regData.gender}
                    onChange={(e) => setRegData({ ...regData, gender: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Blood Group</label>
                  <select
                    value={regData.bloodGroup}
                    onChange={(e) => setRegData({ ...regData, bloodGroup: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white"
                  >
                    {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Existing Conditions (optional)</label>
                  <input
                    type="text"
                    value={regData.chronicConditions}
                    onChange={(e) => setRegData({ ...regData, chronicConditions: e.target.value })}
                    placeholder="e.g. Asthma, Diabetes, None"
                    className="w-full p-2 rounded-xl border border-slate-200 text-xs text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Known Drug Allergies (optional)</label>
                  <input
                    type="text"
                    value={regData.allergies}
                    onChange={(e) => setRegData({ ...regData, allergies: e.target.value })}
                    placeholder="e.g. Penicillin, Sulfa"
                    className="w-full p-2 rounded-xl border border-slate-200 text-xs text-slate-800"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-700 hover:to-emerald-700 text-white text-xs font-bold rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>{loading ? 'Creating Personalized Profile...' : 'Register & Launch MediCare AI'}</span>
              </button>
            </form>
          )}

          {onClose && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={onClose}
                className="text-[11px] font-semibold text-slate-400 hover:text-slate-600 underline"
              >
                Continue exploring as Guest
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
