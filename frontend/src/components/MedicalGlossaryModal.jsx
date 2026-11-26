import React, { useState } from 'react';
import { BookOpen, X, Search, Sparkles } from 'lucide-react';

const MEDICAL_TERMS = [
  {
    term: 'HbA1c (Glycated Hemoglobin)',
    category: 'Endocrinology',
    definition: 'A blood test measuring the average percentage of blood sugar attached to hemoglobin over the past 2–3 months.',
    referenceRange: 'Normal: <5.7% | Prediabetes: 5.7–6.4% | Diabetes: >=6.5%'
  },
  {
    term: 'Systolic Blood Pressure',
    category: 'Cardiology',
    definition: 'The maximum pressure exerted by circulating blood against arterial walls when the heart contracts and pumps blood.',
    referenceRange: 'Normal: 90–120 mmHg | Stage 1 High: 130–139 mmHg'
  },
  {
    term: 'Diastolic Blood Pressure',
    category: 'Cardiology',
    definition: 'The arterial pressure measured between heartbeats when the heart muscle rests and refills with oxygenated blood.',
    referenceRange: 'Normal: 60–80 mmHg | Stage 1 High: 80–89 mmHg'
  },
  {
    term: 'Serum Creatinine',
    category: 'Nephrology',
    definition: 'A normal metabolic waste byproduct of muscle tissue breakdown, filtered out exclusively by healthy functioning kidneys.',
    referenceRange: 'Adult Normal: 0.6–1.2 mg/dL'
  },
  {
    term: 'Dyslipidemia',
    category: 'Cardiology & Lipids',
    definition: 'An imbalance of lipids such as cholesterol, low-density lipoproteins (LDL), triglycerides, and high-density lipoproteins (HDL).',
    referenceRange: 'Total Cholesterol: <200 mg/dL | LDL: <100 mg/dL'
  },
  {
    term: 'SpO2 (Pulse Oximetry)',
    category: 'Pulmonology',
    definition: 'The estimated saturation percentage of oxygen bound to hemoglobin molecules circulating in arterial blood.',
    referenceRange: 'Healthy: 95%–100% | Hypoxia Concern: <94%'
  },
  {
    term: 'TSH (Thyroid Stimulating Hormone)',
    category: 'Endocrinology',
    definition: 'Pituitary hormone regulating the release of triiodothyronine (T3) and thyroxine (T4) by the thyroid gland.',
    referenceRange: 'Normal: 0.4–4.5 mIU/L'
  },
  {
    term: 'Platelet Count (Thrombocytes)',
    category: 'Hematology',
    definition: 'Tiny colorless disc-shaped cell fragments in blood essential for forming clots and preventing excessive bleeding.',
    referenceRange: 'Normal: 150,000–450,000 /mcL'
  }
];

export default function MedicalGlossaryModal({ onClose }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = MEDICAL_TERMS.filter(item => 
    item.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.definition.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-fadeIn max-h-[85vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">Medical Terms Dictionary</h3>
              <p className="text-[11px] text-slate-400">Plain-English clinical explanations & normal ranges</p>
            </div>
          </div>

          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="py-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search medical terms (e.g. HbA1c, Creatinine, BP)..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* List of terms */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {filtered.map((item, idx) => (
            <div key={idx} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900">{item.term}</h4>
                <span className="text-[9px] px-2 py-0.2 rounded-full font-bold bg-emerald-100 text-emerald-800">
                  {item.category}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{item.definition}</p>
              <div className="pt-1 text-[10px] text-slate-500 font-mono">
                <strong className="text-slate-700">Reference Standard: </strong>{item.referenceRange}
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-8 text-xs text-slate-400">
              No matching clinical terms found.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
