import React, { useState } from 'react';
import { 
  Activity, 
  Heart, 
  TrendingUp, 
  Plus, 
  Calendar, 
  CheckCircle2, 
  AlertCircle, 
  User, 
  Flame, 
  Droplet,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { logUserVitals } from '../services/api';

export default function VitalsAnalyticsGraphs({ 
  currentUser, 
  onUpdateUserVitals, 
  onSwitchUser 
}) {
  const [activeMetric, setActiveMetric] = useState('glucose'); // 'glucose' | 'bp' | 'heart'
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [newReading, setNewReading] = useState({
    fastingGlucose: 95,
    ppGlucose: 130,
    systolicBP: 120,
    diastolicBP: 80,
    heartRate: 72,
    spo2: 99
  });
  const [loading, setLoading] = useState(false);

  const vitals = currentUser?.vitalsHistory || [];

  const handleSaveVital = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await logUserVitals(currentUser.id, newReading);
      if (res.success) {
        onUpdateUserVitals(res.user);
        setIsLogModalOpen(false);
      }
    } catch (err) {
      alert(err.message || 'Failed to log vitals');
    } finally {
      setLoading(false);
    }
  };

  const latestReading = vitals[vitals.length - 1] || {
    fastingGlucose: 92,
    ppGlucose: 125,
    systolicBP: 120,
    diastolicBP: 80,
    heartRate: 74,
    spo2: 99
  };

  const prevReading = vitals[vitals.length - 2] || latestReading;

  // Helper for SVG Glucose Chart Points (Normalized to width=600, height=220)
  const renderGlucoseChart = () => {
    if (vitals.length < 2) return null;
    const width = 600;
    const height = 220;
    const padding = 40;

    const maxVal = Math.max(...vitals.map(v => Math.max(v.fastingGlucose || 0, v.ppGlucose || 0, 160))) + 20;
    const minVal = Math.max(50, Math.min(...vitals.map(v => Math.min(v.fastingGlucose || 90, v.ppGlucose || 120))) - 20);

    const getX = (idx) => padding + (idx * ((width - (padding * 2)) / (vitals.length - 1)));
    const getY = (val) => height - padding - (((val - minVal) / (maxVal - minVal)) * (height - (padding * 2)));

    // Fasting line path
    const fastingPoints = vitals.map((v, i) => `${getX(i)},${getY(v.fastingGlucose)}`).join(' ');
    // PP line path
    const ppPoints = vitals.map((v, i) => `${getX(i)},${getY(v.ppGlucose)}`).join(' ');

    // Healthy Zone box (70 to 140 mg/dL)
    const y140 = getY(140);
    const y70 = getY(70);

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56 sm:h-64 overflow-visible">
        <defs>
          <linearGradient id="fastingGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Target Healthy Range Band (70 - 140 mg/dL) */}
        <rect
          x={padding}
          y={Math.min(y140, y70)}
          width={width - (padding * 2)}
          height={Math.abs(y70 - y140)}
          fill="#ecfdf5"
          opacity="0.8"
          rx="6"
        />
        <text x={padding + 6} y={y140 + 12} fontSize="9" fill="#059669" fontWeight="bold">
          Target Healthy Glycemic Zone (70–140 mg/dL)
        </text>

        {/* Horizontal reference grid lines */}
        {[80, 120, 160, 200].map(val => {
          const y = getY(val);
          return (
            <g key={val}>
              <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
              <text x={padding - 6} y={y + 3} fontSize="9" fill="#94a3b8" textAnchor="end">{val}</text>
            </g>
          );
        })}

        {/* Post-Prandial Line (Amber) */}
        <polyline
          fill="none"
          stroke="#f59e0b"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={ppPoints}
        />

        {/* Fasting Line (Emerald) */}
        <polyline
          fill="none"
          stroke="#10b981"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={fastingPoints}
        />

        {/* Data Dots & Tooltips */}
        {vitals.map((v, i) => (
          <g key={i}>
            {/* PP Dot */}
            <circle cx={getX(i)} cy={getY(v.ppGlucose)} r="4" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />
            {/* Fasting Dot */}
            <circle cx={getX(i)} cy={getY(v.fastingGlucose)} r="4.5" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
            {/* Date label */}
            <text x={getX(i)} y={height - 10} fontSize="10" fill="#64748b" textAnchor="middle" fontWeight="bold">
              {v.date}
            </text>
          </g>
        ))}
      </svg>
    );
  };

  // Helper for Blood Pressure Dual Line Chart
  const renderBPChart = () => {
    if (vitals.length < 2) return null;
    const width = 600;
    const height = 220;
    const padding = 40;

    const maxVal = Math.max(...vitals.map(v => Math.max(v.systolicBP || 120, 160))) + 15;
    const minVal = Math.min(...vitals.map(v => Math.min(v.diastolicBP || 80, 60))) - 15;

    const getX = (idx) => padding + (idx * ((width - (padding * 2)) / (vitals.length - 1)));
    const getY = (val) => height - padding - (((val - minVal) / (maxVal - minVal)) * (height - (padding * 2)));

    const sysPoints = vitals.map((v, i) => `${getX(i)},${getY(v.systolicBP)}`).join(' ');
    const diaPoints = vitals.map((v, i) => `${getX(i)},${getY(v.diastolicBP)}`).join(' ');

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56 sm:h-64 overflow-visible">
        {/* Normal BP Reference Lines (<120 / <80) */}
        <line x1={padding} y1={getY(120)} x2={width - padding} y2={getY(120)} stroke="#ef4444" strokeDasharray="4 4" strokeWidth="1" />
        <text x={width - padding} y={getY(120) - 4} fontSize="9" fill="#ef4444" textAnchor="end" fontWeight="bold">
          Normal Systolic Threshold (120 mmHg)
        </text>

        <line x1={padding} y1={getY(80)} x2={width - padding} y2={getY(80)} stroke="#3b82f6" strokeDasharray="4 4" strokeWidth="1" />
        <text x={width - padding} y={getY(80) - 4} fontSize="9" fill="#3b82f6" textAnchor="end" fontWeight="bold">
          Normal Diastolic Threshold (80 mmHg)
        </text>

        {/* Systolic Line (Red) */}
        <polyline fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" points={sysPoints} />
        {/* Diastolic Line (Blue) */}
        <polyline fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" points={diaPoints} />

        {/* Data points */}
        {vitals.map((v, i) => (
          <g key={i}>
            <circle cx={getX(i)} cy={getY(v.systolicBP)} r="4" fill="#ef4444" stroke="#ffffff" strokeWidth="2" />
            <circle cx={getX(i)} cy={getY(v.diastolicBP)} r="4" fill="#3b82f6" stroke="#ffffff" strokeWidth="2" />
            <text x={getX(i)} y={height - 10} fontSize="10" fill="#64748b" textAnchor="middle" fontWeight="bold">
              {v.date}
            </text>
          </g>
        ))}
      </svg>
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn">
      
      {/* Top Header & Patient Switcher */}
      <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-indigo-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <img
              src={currentUser?.avatar}
              alt={currentUser?.name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-white/30 shadow-md"
            />
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl sm:text-2xl font-black">{currentUser?.name}</h1>
                <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold">
                  {currentUser?.relation} • {currentUser?.age}Y • {currentUser?.bloodGroup}
                </span>
              </div>
              <p className="text-xs text-emerald-100 mt-1">
                {currentUser?.chronicConditions?.join(', ') || 'No chronic conditions reported'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button
              onClick={onSwitchUser}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-white/15 hover:bg-white/25 backdrop-blur-md rounded-xl text-xs font-bold text-white border border-white/20 transition-all flex items-center justify-center space-x-1.5"
            >
              <User className="w-3.5 h-3.5" />
              <span>Switch Family Member</span>
            </button>

            <button
              onClick={() => setIsLogModalOpen(true)}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-white text-emerald-800 hover:bg-emerald-50 rounded-xl text-xs font-extrabold shadow-md transition-all flex items-center justify-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>+ Log Today's Vitals</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Interactive Key Vitals Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Fasting Glucose Card */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Fasting Glucose</span>
            <Droplet className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{latestReading.fastingGlucose}</span>
            <span className="text-xs font-semibold text-slate-400">mg/dL</span>
          </div>
          <div className="flex items-center justify-between pt-1 text-[11px]">
            <span className={`px-2 py-0.5 rounded-full font-bold ${
              latestReading.fastingGlucose <= 99 
                ? 'bg-emerald-100 text-emerald-800' 
                : latestReading.fastingGlucose <= 125 
                ? 'bg-amber-100 text-amber-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {latestReading.fastingGlucose <= 99 ? 'Normal' : latestReading.fastingGlucose <= 125 ? 'Pre-diabetic' : 'High Glycemia'}
            </span>
            <span className="text-slate-400">PP: {latestReading.ppGlucose} mg/dL</span>
          </div>
        </div>

        {/* Blood Pressure Card */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Blood Pressure</span>
            <Activity className="w-4 h-4 text-red-500" />
          </div>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{latestReading.systolicBP}/{latestReading.diastolicBP}</span>
            <span className="text-xs font-semibold text-slate-400">mmHg</span>
          </div>
          <div className="flex items-center justify-between pt-1 text-[11px]">
            <span className={`px-2 py-0.5 rounded-full font-bold ${
              latestReading.systolicBP <= 120 && latestReading.diastolicBP <= 80
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}>
              {latestReading.systolicBP <= 120 && latestReading.diastolicBP <= 80 ? 'Optimal' : 'Elevated BP'}
            </span>
            <span className="text-slate-400">Sys/Dia</span>
          </div>
        </div>

        {/* Heart Rate with Live ECG Wave */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Resting Heart Rate</span>
            <Heart className="w-4 h-4 text-rose-500 animate-pulse" />
          </div>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{latestReading.heartRate}</span>
            <span className="text-xs font-semibold text-slate-400">BPM</span>
          </div>
          <div className="pt-1 flex items-center space-x-2">
            {/* Mini Animated Pulse SVG */}
            <svg viewBox="0 0 100 20" className="w-20 h-4 stroke-rose-500 fill-none stroke-2">
              <path d="M0,10 L30,10 L35,2 L40,18 L45,5 L50,14 L55,10 L100,10" />
            </svg>
            <span className="text-[10px] text-emerald-700 font-bold">Regular Rhythm</span>
          </div>
        </div>

        {/* Blood Oxygen SpO2 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Blood Oxygen (SpO2)</span>
            <Activity className="w-4 h-4 text-sky-500" />
          </div>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{latestReading.spo2}%</span>
            <span className="text-xs font-semibold text-slate-400">Pulse Ox</span>
          </div>
          <div className="flex items-center justify-between pt-1 text-[11px]">
            <span className="px-2 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800">
              Optimal Saturation
            </span>
            <span className="text-slate-400">Norm &gt; 95%</span>
          </div>
        </div>

      </div>

      {/* Main Interactive Trends Graph Canvas */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
        
        {/* Graph Tabs Selector */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <span>Longitudinal Vitals Trends & Clinical Analysis</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Historical readings across 7 consecutive clinical checkpoints for {currentUser?.name}.
            </p>
          </div>

          <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveMetric('glucose')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeMetric === 'glucose' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'
              }`}
            >
              Blood Glucose (mg/dL)
            </button>
            <button
              onClick={() => setActiveMetric('bp')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeMetric === 'bp' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'
              }`}
            >
              Blood Pressure (mmHg)
            </button>
          </div>
        </div>

        {/* Legend */}
        {activeMetric === 'glucose' && (
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
              <span className="text-slate-700">Fasting Glucose (FBS)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-500"></span>
              <span className="text-slate-700">Post-Prandial Glucose (PPBS)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-300"></span>
              <span className="text-slate-500">Target Range (70–140 mg/dL)</span>
            </div>
          </div>
        )}

        {activeMetric === 'bp' && (
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-red-500"></span>
              <span className="text-slate-700">Systolic Pressure (mmHg)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-blue-500"></span>
              <span className="text-slate-700">Diastolic Pressure (mmHg)</span>
            </div>
          </div>
        )}

        {/* Rendered SVG Graph */}
        <div className="py-2">
          {activeMetric === 'glucose' ? renderGlucoseChart() : renderBPChart()}
        </div>

        {/* Clinical Insight Footer */}
        <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200 flex items-start space-x-3 text-xs text-slate-700">
          <Sparkles className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-emerald-950 block">AI Clinical Trend Evaluation:</span>
            <p className="mt-0.5 leading-relaxed">
              {activeMetric === 'glucose' 
                ? `${currentUser?.name}'s fasting glucose has trended steadily towards optimal stabilization over the past 7 days. Consistency in low-glycemic fiber intake (oats/millets) and daily post-meal walking is visibly yielding positive metabolic control.`
                : `${currentUser?.name}'s arterial blood pressure indicates stable vascular resistance with systolic levels averaging ${Math.round(vitals.reduce((acc, v) => acc + (v.systolicBP || 120), 0) / vitals.length)} mmHg. Continued sodium restriction (<2,000mg/day) recommended.`
              }
            </p>
          </div>
        </div>

      </div>

      {/* Log Today's Reading Modal */}
      {isLogModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-fadeIn">
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Log Today's Health Vitals
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              For patient: <strong className="text-slate-800">{currentUser?.name}</strong>
            </p>

            <form onSubmit={handleSaveVital} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Fasting Sugar (mg/dL)</label>
                  <input
                    type="number"
                    required
                    value={newReading.fastingGlucose}
                    onChange={(e) => setNewReading({ ...newReading, fastingGlucose: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Post-Prandial Sugar</label>
                  <input
                    type="number"
                    required
                    value={newReading.ppGlucose}
                    onChange={(e) => setNewReading({ ...newReading, ppGlucose: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Systolic BP (mmHg)</label>
                  <input
                    type="number"
                    required
                    value={newReading.systolicBP}
                    onChange={(e) => setNewReading({ ...newReading, systolicBP: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Diastolic BP (mmHg)</label>
                  <input
                    type="number"
                    required
                    value={newReading.diastolicBP}
                    onChange={(e) => setNewReading({ ...newReading, diastolicBP: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Heart Rate (BPM)</label>
                  <input
                    type="number"
                    required
                    value={newReading.heartRate}
                    onChange={(e) => setNewReading({ ...newReading, heartRate: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">SpO2 Oxygen (%)</label>
                  <input
                    type="number"
                    required
                    value={newReading.spo2}
                    onChange={(e) => setNewReading({ ...newReading, spo2: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsLogModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  {loading ? 'Saving...' : 'Save & Update Trends'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
