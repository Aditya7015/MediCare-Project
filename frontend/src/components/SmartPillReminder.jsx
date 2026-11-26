import React, { useState, useRef } from 'react';
import { 
  Bell, 
  CheckCircle2, 
  Clock, 
  Pill, 
  Plus, 
  Flame, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Calendar,
  AlertCircle,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';

const DEFAULT_SCHEDULE = [
  {
    id: 'pill-1',
    name: 'Metformin Hydrochloride 500mg',
    slot: 'Morning (08:00 AM)',
    timeCategory: 'morning',
    instruction: '1 tablet with breakfast',
    category: 'Diabetes Care',
    taken: true,
    pillColor: 'bg-emerald-500'
  },
  {
    id: 'pill-2',
    name: 'Telma 40 (Telmisartan 40mg)',
    slot: 'Morning (08:00 AM)',
    timeCategory: 'morning',
    instruction: '1 tablet post breakfast',
    category: 'Blood Pressure',
    taken: true,
    pillColor: 'bg-blue-500'
  },
  {
    id: 'pill-3',
    name: 'Limcee Vitamin C 500mg',
    slot: 'Afternoon (01:30 PM)',
    timeCategory: 'afternoon',
    instruction: '1 chewable tablet post lunch',
    category: 'Immunity & Nutrition',
    taken: false,
    pillColor: 'bg-amber-500'
  },
  {
    id: 'pill-4',
    name: 'Pantoprazole 40mg (Pan-40)',
    slot: 'Evening (07:00 PM)',
    timeCategory: 'evening',
    instruction: '1 tablet 30 mins before dinner',
    category: 'Acidity & Reflux',
    taken: false,
    pillColor: 'bg-purple-500'
  },
  {
    id: 'pill-5',
    name: 'Alpha Lipoic Acid + B-Complex',
    slot: 'Bedtime (10:00 PM)',
    timeCategory: 'night',
    instruction: '1 capsule with warm water before sleep',
    category: 'Nerve Health',
    taken: false,
    pillColor: 'bg-indigo-500'
  }
];

export default function SmartPillReminder({ currentUser }) {
  const [schedule, setSchedule] = useState(DEFAULT_SCHEDULE);
  const [streakDays, setStreakDays] = useState(7);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newMed, setNewMed] = useState({
    name: '',
    slot: 'Morning (08:00 AM)',
    timeCategory: 'morning',
    instruction: '1 tablet after food',
    category: 'General Prescription'
  });

  const audioCtxRef = useRef(null);

  // Play gentle clinical chime via Web Audio API
  const playChime = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 chord
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + (idx * 0.12));
        gain.gain.setValueAtTime(0.15, ctx.currentTime + (idx * 0.12));
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (idx * 0.12) + 0.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + (idx * 0.12));
        osc.stop(ctx.currentTime + (idx * 0.12) + 0.6);
      });
    } catch (e) {
      console.warn('Audio chime warning:', e);
    }
  };

  const toggleTaken = (id) => {
    setSchedule(prev => 
      prev.map(p => {
        if (p.id === id) {
          const nextState = !p.taken;
          if (nextState) {
            playChime();
            confetti({
              particleCount: 40,
              spread: 50,
              origin: { y: 0.7 }
            });
          }
          return { ...p, taken: nextState };
        }
        return p;
      })
    );
  };

  const handleAddMedication = (e) => {
    e.preventDefault();
    if (!newMed.name.trim()) return;

    const newItem = {
      id: `pill-${Date.now()}`,
      name: newMed.name,
      slot: newMed.slot,
      timeCategory: newMed.timeCategory,
      instruction: newMed.instruction,
      category: newMed.category,
      taken: false,
      pillColor: 'bg-emerald-500'
    };

    setSchedule(prev => [...prev, newItem]);
    setIsAddModalOpen(false);
    setNewMed({
      name: '',
      slot: 'Morning (08:00 AM)',
      timeCategory: 'morning',
      instruction: '1 tablet after food',
      category: 'General Prescription'
    });
  };

  const takenCount = schedule.filter(p => p.taken).length;
  const compliancePercent = Math.round((takenCount / schedule.length) * 100) || 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-700 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="max-w-xl">
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md mb-3">
              <Bell className="w-3.5 h-3.5" />
              <span>Smart Adherence & Audio Chime Tracker</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Pill Reminder & Medication Schedule
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-emerald-100 leading-relaxed">
              Active schedule tailored for <strong className="text-white">{currentUser?.name || 'Patient'}</strong>. Never miss a prescribed dose.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={playChime}
              className="px-3.5 py-2 bg-white/15 hover:bg-white/25 rounded-xl text-xs font-bold border border-white/20 transition-all flex items-center space-x-1.5"
              title="Test gentle audio alarm chime"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Test Audio Alarm</span>
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2 bg-white text-emerald-800 hover:bg-emerald-50 rounded-xl text-xs font-extrabold shadow-md transition-all flex items-center space-x-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add Reminder</span>
            </button>
          </div>
        </div>

        {/* Adherence Streak Bar */}
        <div className="mt-6 pt-4 border-t border-emerald-500/40 grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="flex items-center space-x-2">
            <Flame className="w-5 h-5 text-amber-300 animate-bounce" />
            <div>
              <span className="text-[10px] text-emerald-100 block">Adherence Streak</span>
              <span className="text-base font-extrabold text-white">{streakDays} Consecutive Days</span>
            </div>
          </div>

          <div>
            <span className="text-[10px] text-emerald-100 block">Today's Progress</span>
            <span className="text-base font-extrabold text-white">{takenCount} of {schedule.length} Taken ({compliancePercent}%)</span>
          </div>

          <div className="hidden sm:block">
            <span className="text-[10px] text-emerald-100 block">Next Scheduled Dose</span>
            <span className="text-base font-extrabold text-white">01:30 PM (Afternoon)</span>
          </div>
        </div>
      </div>

      {/* Medication Timeline List */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
            <Clock className="w-4 h-4 text-emerald-600" />
            <span>Daily Intake Schedule (Today)</span>
          </h3>
          <span className="text-xs text-slate-400">Tap circle to mark as taken</span>
        </div>

        <div className="space-y-3">
          {schedule.map((pill) => (
            <div
              key={pill.id}
              onClick={() => toggleTaken(pill.id)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                pill.taken
                  ? 'bg-emerald-50/60 border-emerald-300 opacity-80'
                  : 'bg-slate-50 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/20'
              }`}
            >
              <div className="flex items-start space-x-3.5">
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mt-0.5 transition-colors ${
                    pill.taken
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-slate-300 hover:border-emerald-500'
                  }`}
                >
                  {pill.taken && <CheckCircle2 className="w-4 h-4" />}
                </div>

                <div>
                  <div className="flex items-center space-x-2">
                    <h4 className={`text-sm font-bold ${pill.taken ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                      {pill.name}
                    </h4>
                    <span className="text-[10px] px-2 py-0.2 rounded-full font-bold bg-slate-200 text-slate-700">
                      {pill.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{pill.instruction}</p>
                  <p className="text-[11px] font-semibold text-emerald-700 mt-1 flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>{pill.slot}</span>
                  </p>
                </div>
              </div>

              <div>
                <span className={`text-xs font-bold px-3 py-1 rounded-xl border ${
                  pill.taken
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}>
                  {pill.taken ? 'Taken ✓' : 'Pending'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Reminder Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-fadeIn">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Add New Medication Reminder</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMedication} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Medication Name & Dosage</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Azithromycin 500mg"
                  value={newMed.name}
                  onChange={(e) => setNewMed({ ...newMed, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Schedule Slot</label>
                  <select
                    value={newMed.slot}
                    onChange={(e) => setNewMed({ ...newMed, slot: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs bg-white font-medium"
                  >
                    <option value="Morning (08:00 AM)">Morning (08:00 AM)</option>
                    <option value="Afternoon (01:30 PM)">Afternoon (01:30 PM)</option>
                    <option value="Evening (07:00 PM)">Evening (07:00 PM)</option>
                    <option value="Bedtime (10:00 PM)">Bedtime (10:00 PM)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Category</label>
                  <input
                    type="text"
                    value={newMed.category}
                    onChange={(e) => setNewMed({ ...newMed, category: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Dosage Instruction</label>
                <input
                  type="text"
                  value={newMed.instruction}
                  onChange={(e) => setNewMed({ ...newMed, instruction: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  Save Reminder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
