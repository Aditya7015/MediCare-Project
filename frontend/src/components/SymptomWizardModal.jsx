import React, { useState } from 'react';
import { X, ChevronRight, ChevronLeft, Check, Sparkles } from 'lucide-react';

export default function SymptomWizardModal({ onClose, onComplete }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    age: 26,
    gender: 'Male',
    region: 'Chest / Respiratory',
    symptoms: [],
    duration: '2-3 days',
    painLevel: 5,
    medicalHistory: []
  });

  const regions = [
    'Head, Eyes & Throat',
    'Chest / Respiratory',
    'Abdomen & Stomach',
    'Bones, Joints & Muscles',
    'Skin & Allergies',
    'Whole Body Malaise / Fever'
  ];

  const regionSymptomsMap = {
    'Head, Eyes & Throat': ['Throat Soreness', 'Migraine / Headache', 'Sinus Pressure', 'Dizziness', 'Ear Ache', 'Sneezing'],
    'Chest / Respiratory': ['Dry Cough', 'Productive Phlegm', 'Shortness of Breath', 'Wheezing', 'Chest Tightness', 'Palpitations'],
    'Abdomen & Stomach': ['Stomach Cramps', 'Severe Acidity / Heartburn', 'Nausea / Vomiting', 'Diarrhea / Loose Stools', 'Bloating / Gas'],
    'Bones, Joints & Muscles': ['Knee Joint Pain', 'Lower Back Ache', 'Muscle Soreness', 'Stiffness', 'Sprain / Swelling'],
    'Skin & Allergies': ['Itchy Red Rash', 'Hives', 'Dry Flaking Skin', 'Acne Breakout', 'Blisters'],
    'Whole Body Malaise / Fever': ['High Fever (>101°F)', 'Chills / Shivering', 'Extreme Fatigue', 'Body Weakness', 'Loss of Appetite']
  };

  const toggleSymptom = (sym) => {
    setFormData(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(sym)
        ? prev.symptoms.filter(s => s !== sym)
        : [...prev.symptoms, sym]
    }));
  };

  const toggleHistory = (item) => {
    setFormData(prev => ({
      ...prev,
      medicalHistory: prev.medicalHistory.includes(item)
        ? prev.medicalHistory.filter(h => h !== item)
        : [...prev.medicalHistory, item]
    }));
  };

  const handleNext = () => {
    if (step < 5) setStep(step + 1);
    else onComplete(formData);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-100 animate-fadeIn">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
              Step {step} of 5
            </div>
            <h3 className="text-lg font-bold text-slate-800">
              Guided Symptom Checker
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Line */}
        <div className="w-full bg-slate-100 rounded-full h-1.5 my-4">
          <div 
            className="bg-emerald-600 h-1.5 rounded-full transition-all duration-300"
            style={{ width: `${(step / 5) * 100}%` }}
          ></div>
        </div>

        {/* STEP 1: Age & Gender */}
        {step === 1 && (
          <div className="space-y-4 py-2">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Patient Age (Years)</label>
              <input
                type="number"
                min="1"
                max="120"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                className="w-full p-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-800"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Biological Gender</label>
              <div className="grid grid-cols-3 gap-2">
                {['Male', 'Female', 'Other'].map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setFormData({ ...formData, gender: g })}
                    className={`p-3 rounded-xl text-xs font-bold border transition-all ${
                      formData.gender === g
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Body Region */}
        {step === 2 && (
          <div className="space-y-3 py-2">
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Select Primary Area of Discomfort
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {regions.map(r => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setFormData({ ...formData, region: r, symptoms: [] })}
                  className={`p-3 rounded-xl text-left text-xs font-bold border transition-all ${
                    formData.region === r
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-500 shadow-sm'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: Symptoms & Duration */}
        {step === 3 && (
          <div className="space-y-4 py-2">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Select Observed Symptoms for ({formData.region})
              </label>
              <div className="flex flex-wrap gap-2 mt-2 max-h-48 overflow-y-auto p-1">
                {(regionSymptomsMap[formData.region] || []).map(sym => {
                  const selected = formData.symptoms.includes(sym);
                  return (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => toggleSymptom(sym)}
                      className={`text-xs px-3 py-1.5 rounded-xl font-medium border transition-all flex items-center space-x-1 ${
                        selected
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3" />}
                      <span>{sym}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Duration of Symptoms</label>
              <select
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white"
              >
                <option value="Less than 24 hours">Less than 24 hours (Sudden onset)</option>
                <option value="2-3 days">2 - 3 days</option>
                <option value="1 week">About 1 week</option>
                <option value="More than 2 weeks">Chronic (More than 2 weeks)</option>
              </select>
            </div>
          </div>
        )}

        {/* STEP 4: Pain & Severity Scale */}
        {step === 4 && (
          <div className="space-y-4 py-2">
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-700">Pain / Severity Level</label>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  {formData.painLevel} / 10
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={formData.painLevel}
                onChange={(e) => setFormData({ ...formData, painLevel: Number(e.target.value) })}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>1 (Mild / Noticeable)</span>
                <span>5 (Moderate)</span>
                <span>10 (Severe / Unbearable)</span>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600">
              {formData.painLevel >= 8 ? (
                <p className="text-red-700 font-semibold">
                  ⚠️ High pain score reported. Immediate medical attention or emergency evaluation is advisable if accompanied by shortness of breath or dizziness.
                </p>
              ) : (
                <p>
                  Pain reported as manageable. Suitable for outpatient AI assessment and lifestyle care.
                </p>
              )}
            </div>
          </div>
        )}

        {/* STEP 5: Pre-existing Conditions */}
        {step === 5 && (
          <div className="space-y-3 py-2">
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Any Pre-existing Conditions or Allergies?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                'Diabetes Mellitus', 
                'Hypertension (High BP)', 
                'Asthma / Respiratory', 
                'Thyroid Disorder', 
                'Cardiac History',
                'Drug / Food Allergy'
              ].map(cond => {
                const selected = formData.medicalHistory.includes(cond);
                return (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => toggleHistory(cond)}
                    className={`p-2.5 rounded-xl text-left text-xs font-medium border transition-all ${
                      selected
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {selected ? '✓ ' : ''}{cond}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Navigation */}
        <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="flex items-center space-x-1 px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          ) : <div></div>}

          <button
            onClick={handleNext}
            className="flex items-center space-x-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20"
          >
            {step === 5 ? (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Complete Assessment</span>
              </>
            ) : (
              <>
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
