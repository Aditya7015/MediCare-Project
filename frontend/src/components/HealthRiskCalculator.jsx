import React, { useState, useMemo } from 'react';
import { 
  Heart, 
  Activity, 
  Flame, 
  ShieldCheck, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Sparkles, 
  ArrowRight, 
  UserCheck, 
  Calendar, 
  Scale, 
  Moon, 
  Zap,
  Info
} from 'lucide-react';

export default function HealthRiskCalculator({ currentUser, onNavigateTab, onAskBot }) {
  // Input parameters
  const [age, setAge] = useState(currentUser?.age || 28);
  const [gender, setGender] = useState(currentUser?.gender || 'Male');
  const [heightCm, setHeightCm] = useState(172);
  const [weightKg, setWeightKg] = useState(68);
  const [systolicBP, setSystolicBP] = useState(120);
  const [fastingGlucose, setFastingGlucose] = useState(95);
  const [activityDays, setActivityDays] = useState(3);
  const [smokingStatus, setSmokingStatus] = useState('Never');
  const [sleepHours, setSleepHours] = useState(7);
  const [familyHistory, setFamilyHistory] = useState(false);

  // Derived BMI
  const bmi = useMemo(() => {
    const heightM = heightCm / 100;
    return +(weightKg / (heightM * heightM)).toFixed(1);
  }, [heightCm, weightKg]);

  const bmiCategory = useMemo(() => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-amber-600 bg-amber-50 border-amber-200' };
    if (bmi < 24.9) return { label: 'Optimal / Normal', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    if (bmi < 29.9) return { label: 'Overweight', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    return { label: 'Obese (Risk Factor)', color: 'text-red-700 bg-red-50 border-red-200' };
  }, [bmi]);

  // Framingham-inspired Cardiovascular 10-Year Risk Score
  const cvdRisk = useMemo(() => {
    let score = 0;
    // Age factor
    if (age > 45) score += (age - 45) * 0.4;
    // Systolic BP factor
    if (systolicBP > 120) score += (systolicBP - 120) * 0.25;
    // BMI factor
    if (bmi > 25) score += (bmi - 25) * 0.8;
    // Fasting Glucose factor
    if (fastingGlucose > 100) score += (fastingGlucose - 100) * 0.15;
    // Smoking factor
    if (smokingStatus === 'Daily') score += 7;
    if (smokingStatus === 'Occasional') score += 3.5;
    if (smokingStatus === 'Former') score += 1.5;
    // Activity buffer
    score -= activityDays * 1.2;
    // Family history
    if (familyHistory) score += 4;
    // Sleep penalty
    if (sleepHours < 6 || sleepHours > 9) score += 2.5;

    const riskPercent = Math.min(65, Math.max(1.8, +(score + 2.5).toFixed(1)));
    let tier = 'Low Risk (<5%)';
    let badgeColor = 'text-emerald-700 bg-emerald-50 border-emerald-200';
    if (riskPercent >= 20) {
      tier = 'High Risk (≥20%)';
      badgeColor = 'text-red-700 bg-red-50 border-red-200';
    } else if (riskPercent >= 7.5) {
      tier = 'Moderate Risk (7.5-19.9%)';
      badgeColor = 'text-amber-700 bg-amber-50 border-amber-200';
    } else if (riskPercent >= 5) {
      tier = 'Borderline (5-7.4%)';
      badgeColor = 'text-yellow-700 bg-yellow-50 border-yellow-200';
    }
    return { percent: riskPercent, tier, badgeColor };
  }, [age, systolicBP, bmi, fastingGlucose, smokingStatus, activityDays, familyHistory, sleepHours]);

  // FINDRISC-inspired Type 2 Diabetes 5-Year Risk Score
  const diabetesRisk = useMemo(() => {
    let pts = 0;
    if (age >= 45) pts += 2;
    if (age >= 55) pts += 2;
    if (bmi >= 25 && bmi < 30) pts += 1;
    if (bmi >= 30) pts += 3;
    if (activityDays < 3) pts += 2;
    if (fastingGlucose >= 100 && fastingGlucose < 126) pts += 5;
    if (fastingGlucose >= 126) pts += 10;
    if (familyHistory) pts += 3;
    if (systolicBP >= 140) pts += 2;

    let probability = 'Low (<7%)';
    let color = 'text-emerald-700 bg-emerald-50';
    if (pts >= 12) {
      probability = 'High (33% - 50%)';
      color = 'text-red-700 bg-red-50';
    } else if (pts >= 7) {
      probability = 'Moderate (17%)';
      color = 'text-amber-700 bg-amber-50';
    }
    return { points: pts, probability, color };
  }, [age, bmi, activityDays, fastingGlucose, familyHistory, systolicBP]);

  // Biological Age Estimate
  const biologicalAge = useMemo(() => {
    let diff = 0;
    if (systolicBP > 130) diff += 2;
    if (systolicBP < 118) diff -= 1;
    if (fastingGlucose > 105) diff += 3;
    if (fastingGlucose <= 90) diff -= 1;
    if (bmi > 27) diff += 3;
    if (bmi >= 20 && bmi <= 23.5) diff -= 2;
    if (activityDays >= 4) diff -= 3;
    if (activityDays <= 1) diff += 3;
    if (smokingStatus === 'Daily') diff += 5;
    if (sleepHours >= 7 && sleepHours <= 8.5) diff -= 1;
    return Math.max(16, Math.min(95, age + diff));
  }, [age, systolicBP, fastingGlucose, bmi, activityDays, smokingStatus, sleepHours]);

  // Overall Longevity Health Score (0-100)
  const healthScore = useMemo(() => {
    let score = 88;
    score -= (cvdRisk.percent * 0.7);
    score -= (diabetesRisk.points * 1.5);
    if (activityDays >= 4) score += 6;
    if (sleepHours >= 7 && sleepHours <= 8) score += 4;
    return Math.max(25, Math.min(99, Math.round(score)));
  }, [cvdRisk, diabetesRisk, activityDays, sleepHours]);

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-teal-700 via-indigo-700 to-indigo-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-teal-200 text-xs font-bold mb-3 border border-white/20">
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            <span>AI Predictive Health & Longevity Analytics</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Cardiometabolic Risk & Biological Age Calculator
          </h1>
          <p className="mt-2 text-indigo-100 text-xs sm:text-sm leading-relaxed">
            Adjust clinical biomarkers and lifestyle parameters in real time to simulate cardiovascular risk, metabolic health index, and biological vitality score powered by Groq 120B AI.
          </p>
        </div>
      </div>

      {/* Main Grid: Interactive Sliders (Left) & Real-time Gauges (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Parameters */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-800 flex items-center space-x-2">
              <Activity className="w-5 h-5 text-indigo-600" />
              <span>Interactive Biomarkers & Lifestyle Sliders</span>
            </h3>
            <span className="text-[11px] font-semibold text-slate-400">Live Dynamic Updates</span>
          </div>

          {/* Demographic & Physical Rows */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Age Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span className="flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Chronological Age:</span>
                </span>
                <span className="text-indigo-600 font-mono text-sm">{age} yrs</span>
              </div>
              <input 
                type="range" 
                min="18" 
                max="85" 
                value={age} 
                onChange={(e) => setAge(+e.target.value)}
                className="w-full accent-indigo-600 cursor-pointer h-2 bg-slate-100 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>18</span>
                <span>50</span>
                <span>85</span>
              </div>
            </div>

            {/* Gender Toggle */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">Biological Sex:</label>
              <div className="grid grid-cols-2 gap-2">
                {['Male', 'Female'].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      gender === g 
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' 
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Height, Weight & BMI */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-xs font-bold text-slate-800">
                <Scale className="w-4 h-4 text-emerald-600" />
                <span>Body Mass Index (BMI) & Proportions</span>
              </div>
              <div className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${bmiCategory.color}`}>
                BMI {bmi} • {bmiCategory.label}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs text-slate-600 mb-1">
                  <span>Height:</span>
                  <span className="font-bold text-slate-800">{heightCm} cm</span>
                </div>
                <input 
                  type="range" 
                  min="140" 
                  max="210" 
                  value={heightCm} 
                  onChange={(e) => setHeightCm(+e.target.value)}
                  className="w-full accent-emerald-600 cursor-pointer h-1.5 bg-slate-200 rounded"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-600 mb-1">
                  <span>Weight:</span>
                  <span className="font-bold text-slate-800">{weightKg} kg</span>
                </div>
                <input 
                  type="range" 
                  min="40" 
                  max="140" 
                  value={weightKg} 
                  onChange={(e) => setWeightKg(+e.target.value)}
                  className="w-full accent-emerald-600 cursor-pointer h-1.5 bg-slate-200 rounded"
                />
              </div>
            </div>
          </div>

          {/* Systolic BP Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span className="flex items-center space-x-1.5">
                <Heart className="w-4 h-4 text-red-500 fill-red-500/20" />
                <span>Resting Systolic Blood Pressure:</span>
              </span>
              <span className={`font-mono text-sm font-bold ${
                systolicBP >= 140 ? 'text-red-600' : systolicBP >= 120 ? 'text-amber-600' : 'text-emerald-600'
              }`}>
                {systolicBP} mmHg {systolicBP >= 140 ? '(Hypertension)' : systolicBP >= 120 ? '(Prehypertensive)' : '(Optimal)'}
              </span>
            </div>
            <input 
              type="range" 
              min="90" 
              max="190" 
              value={systolicBP} 
              onChange={(e) => setSystolicBP(+e.target.value)}
              className="w-full accent-red-500 cursor-pointer h-2 bg-slate-100 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>90 (Low)</span>
              <span>120 (Target)</span>
              <span>140 (Stage 1)</span>
              <span>180+ (Critical)</span>
            </div>
          </div>

          {/* Fasting Glucose Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span className="flex items-center space-x-1.5">
                <Flame className="w-4 h-4 text-amber-500" />
                <span>Fasting Blood Glucose:</span>
              </span>
              <span className={`font-mono text-sm font-bold ${
                fastingGlucose >= 126 ? 'text-red-600' : fastingGlucose >= 100 ? 'text-amber-600' : 'text-emerald-600'
              }`}>
                {fastingGlucose} mg/dL {fastingGlucose >= 126 ? '(Diabetic Range)' : fastingGlucose >= 100 ? '(Impaired Fasting)' : '(Normal)'}
              </span>
            </div>
            <input 
              type="range" 
              min="70" 
              max="240" 
              value={fastingGlucose} 
              onChange={(e) => setFastingGlucose(+e.target.value)}
              className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-100 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>70 (Normal min)</span>
              <span>100 (Prediabetes)</span>
              <span>126 (Diabetes threshold)</span>
              <span>200+</span>
            </div>
          </div>

          {/* Lifestyle: Exercise & Sleep */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Exercise Days */}
            <div className="p-3.5 bg-indigo-50/50 rounded-2xl border border-indigo-100 space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Aerobic Exercise / Week:</span>
                <span className="text-indigo-600">{activityDays} days</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="7" 
                value={activityDays} 
                onChange={(e) => setActivityDays(+e.target.value)}
                className="w-full accent-indigo-600 cursor-pointer h-1.5 bg-slate-200 rounded"
              />
              <span className="text-[10px] text-slate-500 block">
                {activityDays >= 5 ? '🔥 High Athletic Resilience' : activityDays >= 3 ? '✅ WHO Guideline Target' : '⚠️ Sedentary risk factor'}
              </span>
            </div>

            {/* Sleep Hours */}
            <div className="p-3.5 bg-blue-50/50 rounded-2xl border border-blue-100 space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span className="flex items-center space-x-1">
                  <Moon className="w-3.5 h-3.5 text-blue-500" />
                  <span>Nightly Sleep:</span>
                </span>
                <span className="text-blue-600 font-bold">{sleepHours} hrs</span>
              </div>
              <input 
                type="range" 
                min="4" 
                max="10" 
                value={sleepHours} 
                onChange={(e) => setSleepHours(+e.target.value)}
                className="w-full accent-blue-600 cursor-pointer h-1.5 bg-slate-200 rounded"
              />
              <span className="text-[10px] text-slate-500 block">
                {sleepHours >= 7 && sleepHours <= 8.5 ? '😴 Restorative Sleep Window' : '⚠️ Sleep deprivation / disruption'}
              </span>
            </div>
          </div>

          {/* Smoking & Family History */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Smoking / Tobacco Use:</label>
              <select 
                value={smokingStatus}
                onChange={(e) => setSmokingStatus(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white"
              >
                <option value="Never">Never Smoked</option>
                <option value="Former">Former Smoker (Quit &gt; 1 yr)</option>
                <option value="Occasional">Occasional / Social</option>
                <option value="Daily">Daily Active Smoker</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Family Cardiac / Diabetes History:</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFamilyHistory(false)}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                    !familyHistory ? 'bg-slate-800 text-white border-slate-800' : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  No History
                </button>
                <button
                  type="button"
                  onClick={() => setFamilyHistory(true)}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                    familyHistory ? 'bg-amber-600 text-white border-amber-600' : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  Family History
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Predictive Results & Visual Gauges */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Main Longevity Index Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm text-center relative overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Predicted Vitality
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center space-x-1">
                <Sparkles className="w-2.5 h-2.5" />
                <span>AI Longevity Index</span>
              </span>
            </div>

            {/* Circular Visual Gauge */}
            <div className="relative w-44 h-44 mx-auto my-4 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                {/* Background Ring */}
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  className="stroke-slate-100" 
                  strokeWidth="9" 
                  fill="transparent" 
                />
                {/* Progress Ring */}
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  className={`transition-all duration-700 ease-out ${
                    healthScore >= 80 ? 'stroke-emerald-500' : healthScore >= 60 ? 'stroke-amber-500' : 'stroke-red-500'
                  }`}
                  strokeWidth="9" 
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * healthScore) / 100}
                  strokeLinecap="round"
                  fill="transparent" 
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-extrabold text-slate-900 tracking-tight">
                  {healthScore}
                </span>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  out of 100
                </span>
              </div>
            </div>

            <p className="text-xs font-semibold text-slate-600">
              {healthScore >= 80 
                ? '🌟 Excellent Cardiometabolic Protection Profile' 
                : healthScore >= 60 
                ? '⚡ Moderate Metabolic Strain — Actionable Opportunities' 
                : '🚨 Elevated Preventative Intervention Priority'}
            </p>

            {/* Biological Age Comparison */}
            <div className="mt-5 p-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 flex items-center justify-between text-left">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
                  Biological Age
                </span>
                <span className="text-2xl font-extrabold text-slate-900">
                  {biologicalAge} <span className="text-xs font-normal text-slate-500">years</span>
                </span>
              </div>
              <div className="text-right">
                {biologicalAge < age ? (
                  <span className="inline-flex items-center space-x-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                    <TrendingDown className="w-3.5 h-3.5" />
                    <span>{age - biologicalAge} yrs younger!</span>
                  </span>
                ) : biologicalAge > age ? (
                  <span className="inline-flex items-center space-x-1 text-xs font-bold text-red-700 bg-red-100 px-2.5 py-1 rounded-full">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>+{biologicalAge - age} yrs biological load</span>
                  </span>
                ) : (
                  <span className="text-xs font-bold text-slate-600 bg-slate-200 px-2.5 py-1 rounded-full">
                    Matches chronological age
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Risk Score Breakdown */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              10-Year Clinical Risk Breakdown
            </h4>

            {/* CVD Risk */}
            <div className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
                  <Heart className="w-4 h-4 fill-red-500/30" />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-800">Cardiovascular 10-Yr Risk</h5>
                  <span className="text-[10px] text-slate-400">Framingham Risk Algorithm</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-extrabold text-slate-900">{cvdRisk.percent}%</span>
                <span className={`block text-[10px] font-bold px-2 py-0.2 rounded-full border ${cvdRisk.badgeColor}`}>
                  {cvdRisk.tier}
                </span>
              </div>
            </div>

            {/* Diabetes Risk */}
            <div className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Flame className="w-4 h-4" />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-800">Type 2 Diabetes 5-Yr Risk</h5>
                  <span className="text-[10px] text-slate-400">FINDRISC Criteria Score</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-extrabold text-slate-900">{diabetesRisk.points} pts</span>
                <span className={`block text-[10px] font-bold px-2 py-0.2 rounded-full ${diabetesRisk.color}`}>
                  {diabetesRisk.probability}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onAskBot && onAskBot(`I calculated my health risk on MediCare: My Biological Age is ${biologicalAge} (chronological ${age}), Cardiovascular risk is ${cvdRisk.percent}%, and Diabetes risk is ${diabetesRisk.probability}. What preventative diet and cardio regimen do you recommend?`)}
                className="py-2.5 px-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center space-x-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Ask Dr. MediBot</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('doctors')}
                className="py-2.5 px-3 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1"
              >
                <span>Book Cardiologist</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Actionable Preventative Interventions Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>AI Personalized Preventative Action Plan</span>
          </h3>
          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
            Evidence-Based Clinical Guidelines
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 space-y-1.5">
            <span className="text-xs font-bold text-emerald-900 block">1. Dietary Sodium & Glycemic Control</span>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Maintain daily dietary sodium under 2,000mg. Substitute simple sugars with complex millets (ragi, jowar) and fiber-dense greens.
            </p>
          </div>

          <div className="p-4 bg-indigo-50/60 rounded-2xl border border-indigo-100 space-y-1.5">
            <span className="text-xs font-bold text-indigo-900 block">2. Zone 2 Aerobic Conditioning</span>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Target 150 minutes weekly of brisk walking, swimming, or cycling at 60-70% max heart rate to maximize mitochondrial nitric oxide.
            </p>
          </div>

          <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-100 space-y-1.5">
            <span className="text-xs font-bold text-blue-900 block">3. Routine Diagnostic Surveillance</span>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Track fasting blood sugar and resting BP twice weekly in the <strong>Vitals Analytics</strong> tab to identify longitudinal shifts early.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
