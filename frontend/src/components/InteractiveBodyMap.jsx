import React, { useState } from 'react';
import { 
  Activity, 
  Check, 
  Sparkles, 
  ArrowRight,
  Crosshair
} from 'lucide-react';

const BODY_REGIONS = [
  {
    id: 'head',
    name: 'Head, Eyes & Brain',
    x: 50,
    y: 12,
    symptoms: ['Throbbing Headache', 'Migraine with Aura', 'Dizziness / Vertigo', 'Eye Strain', 'Sinus Pressure']
  },
  {
    id: 'throat',
    name: 'Throat, Neck & Airway',
    x: 50,
    y: 24,
    symptoms: ['Sore Throat', 'Difficulty Swallowing', 'Continuous Dry Cough', 'Hoarse Voice', 'Neck Muscle Stiffness']
  },
  {
    id: 'chest',
    name: 'Chest, Heart & Lungs',
    x: 50,
    y: 36,
    symptoms: ['Chest Heaviness / Pressure', 'Shortness of Breath', 'Wheezing / Asthmatic', 'Heart Palpitations / Racing Pulse']
  },
  {
    id: 'abdomen',
    name: 'Abdomen & Digestive System',
    x: 50,
    y: 52,
    symptoms: ['Stomach Cramps', 'Severe Acidity / GERD Heartburn', 'Nausea / Food Poisoning', 'Diarrhea / Loose Stools', 'Bloating / Gas']
  },
  {
    id: 'spine',
    name: 'Spine & Lower Back',
    x: 50,
    y: 65,
    symptoms: ['Lower Back Ache', 'Lumbar Sciatica Pain', 'Spinal Morning Stiffness', 'Postural Muscle Spasm']
  },
  {
    id: 'joints',
    name: 'Knees & Joint Mobility',
    x: 50,
    y: 84,
    symptoms: ['Knee Joint Pain', 'Swelling / Inflammation', 'Joint Clicking / Stiffness', 'Muscle Cramps & Weakness']
  }
];

export default function InteractiveBodyMap({ onApplySymptoms }) {
  const [selectedRegion, setSelectedRegion] = useState(BODY_REGIONS[0]);
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);

  const toggleSymptom = (sym) => {
    setSelectedSymptoms(prev => 
      prev.includes(sym) ? prev.filter(s => s !== sym) : [...prev, sym]
    );
  };

  const handleApplyToDiagnosis = () => {
    if (selectedSymptoms.length === 0) {
      alert('Please select at least one symptom from the body map.');
      return;
    }
    const symptomsString = `Reported symptoms in ${selectedRegion.name}: ${selectedSymptoms.join(', ')}`;
    onApplySymptoms(symptomsString);
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <Crosshair className="w-4 h-4 text-emerald-600" />
            <span>Interactive Anatomical Symptom Locator</span>
          </h3>
          <p className="text-xs text-slate-500">
            Click hot-spots on the body silhouette to identify localized clinical symptoms.
          </p>
        </div>
        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
          Target: {selectedRegion.name}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        
        {/* Silhouette Vector Graphic with Glowing Interactive Points */}
        <div className="md:col-span-5 flex justify-center">
          <div className="relative w-44 sm:w-52 h-96 bg-slate-50 rounded-3xl border border-slate-200 p-4 flex items-center justify-center">
            
            {/* Human Silhouette SVG */}
            <svg viewBox="0 0 100 200" className="w-full h-full fill-slate-200 stroke-slate-300 stroke-1">
              {/* Head */}
              <circle cx="50" cy="22" r="14" />
              {/* Neck */}
              <rect x="46" y="34" width="8" height="8" rx="2" />
              {/* Torso */}
              <path d="M30,42 L70,42 L64,115 L36,115 Z" />
              {/* Arms */}
              <path d="M28,44 L16,95 L22,97 L32,52 Z" />
              <path d="M72,44 L84,95 L78,97 L68,52 Z" />
              {/* Legs */}
              <path d="M37,115 L32,185 L44,185 L48,115 Z" />
              <path d="M63,115 L68,185 L56,185 L52,115 Z" />
            </svg>

            {/* Clickable Glowing Region Target Nodes */}
            {BODY_REGIONS.map((region) => {
              const isSelected = selectedRegion.id === region.id;
              return (
                <button
                  key={region.id}
                  onClick={() => {
                    setSelectedRegion(region);
                    setSelectedSymptoms([]);
                  }}
                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                    isSelected
                      ? 'bg-emerald-600 text-white scale-125 shadow-lg emergency-glow z-10'
                      : 'bg-emerald-400/80 hover:bg-emerald-500 text-white hover:scale-110 shadow-sm'
                  }`}
                  style={{ left: `${region.x}%`, top: `${region.y}%` }}
                  title={region.name}
                >
                  <span className="w-2 h-2 rounded-full bg-white"></span>
                </button>
              );
            })}

          </div>
        </div>

        {/* Symptoms Selector for Selected Region */}
        <div className="md:col-span-7 space-y-4">
          <div className="p-3 bg-emerald-50/60 rounded-2xl border border-emerald-100">
            <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block mb-1">
              Active Anatomical Region:
            </span>
            <h4 className="text-base font-extrabold text-slate-900">{selectedRegion.name}</h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Select symptoms you or your family member are experiencing in this area.
            </p>
          </div>

          {/* Symptom Chips */}
          <div className="flex flex-wrap gap-2">
            {selectedRegion.symptoms.map((symptom, idx) => {
              const checked = selectedSymptoms.includes(symptom);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleSymptom(symptom)}
                  className={`text-xs px-3.5 py-2 rounded-xl font-medium border transition-all flex items-center space-x-1.5 ${
                    checked
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {checked && <Check className="w-3.5 h-3.5" />}
                  <span>{symptom}</span>
                </button>
              );
            })}
          </div>

          {/* Action Button */}
          <div className="pt-3">
            <button
              onClick={handleApplyToDiagnosis}
              disabled={selectedSymptoms.length === 0}
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center space-x-2"
            >
              <span>Feed Selected Symptoms to AI Scanner</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
