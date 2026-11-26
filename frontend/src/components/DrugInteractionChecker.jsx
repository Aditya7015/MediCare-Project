import React, { useState } from 'react';
import { 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Pill, 
  Plus, 
  X, 
  Sparkles, 
  RefreshCw,
  Search
} from 'lucide-react';
import { checkDrugInteractions } from '../services/api';

const COMMON_DRUGS = [
  'Aspirin 75mg',
  'Ibuprofen 400mg',
  'Metformin 500mg',
  'Alcohol / Ethanol',
  'Telmisartan 40mg',
  'Potassium Supplement',
  'Paracetamol 650mg',
  'Augmentin 625mg',
  'Methotrexate 10mg',
  'Pantoprazole 40mg',
  'Cetirizine 10mg'
];

export default function DrugInteractionChecker() {
  const [selectedMeds, setSelectedMeds] = useState(['Aspirin 75mg', 'Ibuprofen 400mg']);
  const [customInput, setCustomInput] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const addMed = (name) => {
    if (!selectedMeds.includes(name)) {
      setSelectedMeds([...selectedMeds, name]);
    }
  };

  const removeMed = (name) => {
    setSelectedMeds(selectedMeds.filter(m => m !== name));
  };

  const handleCheck = async () => {
    if (selectedMeds.length < 2) {
      alert('Please select at least 2 medications to check for drug-drug interactions.');
      return;
    }
    setLoading(true);
    try {
      const res = await checkDrugInteractions(selectedMeds);
      setResult(res);
    } catch (err) {
      alert(err.message || 'Check failed');
    } finally {
      setLoading(false);
    }
  };

  const loadDemoPair = (drugs) => {
    setSelectedMeds(drugs);
    setResult(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="max-w-2xl">
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md mb-3">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>AI Clinical Pharmacology Engine</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Drug-Drug Interaction & Contraindication Checker
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-amber-100 leading-relaxed">
            Screen combinations of medicines, supplements, and dietary compounds for adverse pharmacological interactions, toxicity risks, and absorption competition.
          </p>
        </div>
      </div>

      {/* Main Checker Box */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-5">
        
        {/* Selected Drugs Chips */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-2">
            Selected Medications for Safety Screen ({selectedMeds.length}):
          </label>
          <div className="flex flex-wrap gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-200 min-h-[52px]">
            {selectedMeds.map((med, idx) => (
              <span
                key={idx}
                className="inline-flex items-center space-x-1.5 bg-white text-slate-800 text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs"
              >
                <Pill className="w-3.5 h-3.5 text-emerald-600" />
                <span>{med}</span>
                <button
                  type="button"
                  onClick={() => removeMed(med)}
                  className="hover:text-red-500 ml-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
            {selectedMeds.length === 0 && (
              <span className="text-xs text-slate-400 self-center">
                Click from popular medicines below or type custom names to add...
              </span>
            )}
          </div>
        </div>

        {/* Quick Add Buttons & Demo Pair Buttons */}
        <div>
          <span className="text-xs font-bold text-slate-500 block mb-2">
            Popular Medications & Supplements:
          </span>
          <div className="flex flex-wrap gap-2">
            {COMMON_DRUGS.map((d, i) => (
              <button
                key={i}
                type="button"
                onClick={() => addMed(d)}
                className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                  selectedMeds.includes(d)
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-400 font-bold'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                + {d}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Demo Test Pairs */}
        <div className="pt-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
            Quick Test Clinical Pairs:
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => loadDemoPair(['Aspirin 75mg', 'Ibuprofen 400mg'])}
              className="text-xs px-3 py-1 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg font-semibold border border-red-200"
            >
              ⚡ Test Aspirin + Ibuprofen (Severe GI Bleed)
            </button>
            <button
              onClick={() => loadDemoPair(['Metformin 500mg', 'Alcohol / Ethanol'])}
              className="text-xs px-3 py-1 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg font-semibold border border-red-200"
            >
              ⚡ Test Metformin + Alcohol (Lactic Acidosis)
            </button>
            <button
              onClick={() => loadDemoPair(['Telmisartan 40mg', 'Potassium Supplement'])}
              className="text-xs px-3 py-1 bg-amber-50 text-amber-800 hover:bg-amber-100 rounded-lg font-semibold border border-amber-200"
            >
              ⚡ Test Telmisartan + Potassium (Hyperkalemia)
            </button>
          </div>
        </div>

        {/* Analyze Action Button */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
          <button
            onClick={handleCheck}
            disabled={loading || selectedMeds.length < 2}
            className="w-full sm:w-auto px-6 py-3 bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center justify-center space-x-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? 'Screening Pharmacological Interaction...' : 'Analyze Drug Combination'}</span>
          </button>
        </div>

        {/* Interaction Results Display */}
        {result && (
          <div className="mt-6 pt-5 border-t border-slate-200 animate-fadeIn space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Screening Outcome:
              </h3>
              <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                result.hasInteraction
                  ? 'bg-red-100 text-red-800 border-red-300 font-extrabold'
                  : 'bg-emerald-100 text-emerald-800 border-emerald-300'
              }`}>
                {result.riskLevel}
              </span>
            </div>

            {result.hasInteraction ? (
              <div className="space-y-3">
                {result.interactions.map((inter, idx) => (
                  <div key={idx} className="p-4 bg-red-50 rounded-2xl border border-red-200 space-y-2">
                    <div className="flex items-start space-x-2.5">
                      <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-sm font-bold text-red-950">{inter.title}</h4>
                        <span className={`text-[10px] px-2 py-0.2 rounded-full font-bold border mt-1 inline-block ${inter.severityBadge}`}>
                          {inter.severity}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-red-900 leading-relaxed pl-7">
                      {inter.description}
                    </p>
                    <div className="pl-7 pt-2 border-t border-red-200/60 text-xs text-slate-800">
                      <strong className="text-red-950">Clinical Recommendation: </strong>
                      {inter.recommendation}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-start space-x-3 text-xs text-emerald-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-emerald-950">No Adverse Interactions Identified</h4>
                  <p className="mt-0.5 leading-relaxed">{result.message}</p>
                </div>
              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
}
