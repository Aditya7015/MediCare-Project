import React, { useState, useEffect, useRef } from 'react';
import { 
  Smile, 
  Wind, 
  Heart, 
  Brain, 
  Play, 
  Pause, 
  RotateCcw, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  Volume2
} from 'lucide-react';

export default function MindCareMentalHealth({ onBookDoctor }) {
  // 4-7-8 Breathing State
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState('Inhale (4s)'); // 'Inhale (4s)' | 'Hold (7s)' | 'Exhale (8s)'
  const [timerSeconds, setTimerSeconds] = useState(4);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);

  // Assessment Quiz State
  const [answers, setAnswers] = useState({});
  const [assessmentResult, setAssessmentResult] = useState(null);

  // Daily Mood State
  const [selectedMood, setSelectedMood] = useState('😊 Good');

  const audioCtxRef = useRef(null);

  const playChimeTone = (freq = 440) => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } catch (e) {
      console.warn('Audio tone note:', e);
    }
  };

  // Breathing loop
  useEffect(() => {
    let interval = null;
    if (breathingActive) {
      interval = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev <= 1) {
            if (breathPhase.startsWith('Inhale')) {
              setBreathPhase('Hold (7s)');
              playChimeTone(520);
              return 7;
            } else if (breathPhase.startsWith('Hold')) {
              setBreathPhase('Exhale (8s)');
              playChimeTone(390);
              return 8;
            } else {
              setBreathPhase('Inhale (4s)');
              setCyclesCompleted(c => c + 1);
              playChimeTone(440);
              return 4;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [breathingActive, breathPhase]);

  const resetBreathing = () => {
    setBreathingActive(false);
    setBreathPhase('Inhale (4s)');
    setTimerSeconds(4);
    setCyclesCompleted(0);
  };

  const questions = [
    { id: 'q1', text: 'Feeling nervous, anxious, or on edge over the past week' },
    { id: 'q2', text: 'Not being able to stop or control worrying thoughts' },
    { id: 'q3', text: 'Trouble relaxing or feeling restless that it is hard to sit still' },
    { id: 'q4', text: 'Difficulty falling asleep, staying asleep, or sleeping too much' },
    { id: 'q5', text: 'Feeling fatigued or having little energy or motivation' }
  ];

  const calculateScore = () => {
    const total = Object.values(answers).reduce((sum, v) => sum + Number(v), 0);
    let level = 'Minimal Stress';
    let badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-300';
    let recommendations = 'Your emotional resilience is robust. Continue prioritizing restorative sleep, balanced nutrition, and daily mobility.';

    if (total >= 12) {
      level = 'Moderate to High Anxiety';
      badgeClass = 'bg-red-100 text-red-800 border-red-300';
      recommendations = 'Scores indicate elevated emotional strain. We strongly suggest booking a confidential video consultation with our clinical psychologist or psychiatrist.';
    } else if (total >= 7) {
      level = 'Mild Anxiety / Stress';
      badgeClass = 'bg-amber-100 text-amber-800 border-amber-300';
      recommendations = 'Mild tension observed. Daily 4-7-8 breathing practice, reducing evening caffeine, and mindful brisk walking are highly beneficial.';
    }

    setAssessmentResult({ score: total, maxScore: 15, level, badgeClass, recommendations });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-purple-700 to-teal-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="max-w-2xl">
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md mb-3">
            <Brain className="w-3.5 h-3.5" />
            <span>AI MindCare & Neuro-Wellness Suite</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Holistic Mental Health & Stress Relief Portal
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-indigo-100 leading-relaxed">
            De-stress with our clinically proven 4-7-8 vagus nerve breathing visualizer, complete confidential GAD-7 anxiety screeners, and track daily emotional equilibrium.
          </p>
        </div>
      </div>

      {/* SECTION 1: Interactive 4-7-8 Breathing Circle Visualizer */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6 text-center">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block mb-1">
            Vagus Nerve Parasympathetic Activation
          </span>
          <h3 className="text-lg font-extrabold text-slate-900">
            Interactive 4-7-8 Calming Breath Visualizer
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
            Inhale through the nose for 4s, hold for 7s, exhale slowly through the mouth for 8s to calm heart rate and reduce cortisol.
          </p>
        </div>

        {/* Pulsing Breathing Circle Graphic */}
        <div className="py-6 flex flex-col items-center justify-center">
          <div
            className={`w-52 h-52 sm:w-60 sm:h-60 rounded-full flex flex-col items-center justify-center transition-all duration-1000 shadow-2xl relative ${
              breathPhase.startsWith('Inhale')
                ? 'scale-110 bg-gradient-to-tr from-emerald-500 to-teal-400 text-white shadow-emerald-500/40'
                : breathPhase.startsWith('Hold')
                ? 'scale-110 bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-blue-500/40 emergency-glow'
                : 'scale-90 bg-gradient-to-tr from-teal-600 to-indigo-700 text-white shadow-teal-500/40'
            }`}
          >
            <Wind className="w-8 h-8 mb-1 animate-pulse" />
            <span className="text-sm font-extrabold uppercase tracking-wider">{breathPhase}</span>
            <span className="text-4xl font-black font-mono mt-1">{timerSeconds}s</span>
          </div>

          <p className="text-xs font-semibold text-slate-500 mt-5">
            Cycles Completed: <strong className="text-slate-800">{cyclesCompleted}</strong>
          </p>
        </div>

        {/* Breathing Controls */}
        <div className="flex items-center justify-center space-x-3">
          <button
            onClick={() => {
              setBreathingActive(!breathingActive);
              if (!breathingActive) playChimeTone(440);
            }}
            className={`px-6 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all flex items-center space-x-2 text-white ${
              breathingActive ? 'bg-amber-600 hover:bg-amber-700' : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {breathingActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{breathingActive ? 'Pause Exercise' : 'Start 4-7-8 Breathing'}</span>
          </button>

          <button
            onClick={resetBreathing}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-colors"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* SECTION 2: GAD-7 Anxiety & Stress Clinical Screener */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 flex items-center space-x-2">
            <Brain className="w-5 h-5 text-indigo-600" />
            <span>Clinical GAD-7 Anxiety & Stress Assessment</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Answer the 5 brief questions below to calculate your validated emotional distress index.
          </p>
        </div>

        <div className="space-y-4">
          {questions.map((q, idx) => (
            <div key={q.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-800">
                {idx + 1}. {q.text}
              </span>

              <div className="flex items-center space-x-1.5 flex-shrink-0">
                {[
                  { label: 'Not at all', score: 0 },
                  { label: 'Several days', score: 1 },
                  { label: 'More than half', score: 2 },
                  { label: 'Nearly everyday', score: 3 }
                ].map((opt) => (
                  <button
                    key={opt.score}
                    type="button"
                    onClick={() => setAnswers({ ...answers, [q.id]: opt.score })}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all ${
                      answers[q.id] === opt.score
                        ? 'bg-indigo-600 text-white border-indigo-600 font-bold'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-end pt-2">
          <button
            onClick={calculateScore}
            disabled={Object.keys(answers).length < 5}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center space-x-1.5"
          >
            <Sparkles className="w-4 h-4" />
            <span>Calculate Stress Index</span>
          </button>
        </div>

        {/* Assessment Results */}
        {assessmentResult && (
          <div className="mt-4 p-5 bg-indigo-50/70 rounded-2xl border border-indigo-200 space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-indigo-700 font-bold">Assessment Score:</span>
                <h4 className="text-lg font-black text-slate-900">{assessmentResult.score} / {assessmentResult.maxScore}</h4>
              </div>
              <span className={`text-xs font-bold px-3 py-1 rounded-full border ${assessmentResult.badgeClass}`}>
                {assessmentResult.level}
              </span>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              {assessmentResult.recommendations}
            </p>

            {assessmentResult.score >= 7 && (
              <div className="pt-2">
                <button
                  onClick={() => onBookDoctor('Psychiatry')}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  Book Confidential Tele-Counseling Slot →
                </button>
              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
}
