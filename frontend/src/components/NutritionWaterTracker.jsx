import React, { useState } from 'react';
import { 
  Droplet, 
  Apple, 
  Flame, 
  Plus, 
  Minus, 
  RotateCcw, 
  Sparkles, 
  Check, 
  Heart,
  Utensils
} from 'lucide-react';

export default function NutritionWaterTracker({ currentUser }) {
  const [waterMl, setWaterMl] = useState(1750);
  const targetWaterMl = 3000;

  const addWater = (amount) => {
    setWaterMl(prev => Math.min(4000, Math.max(0, prev + amount)));
  };

  const waterPercent = Math.min(100, Math.round((waterMl / targetWaterMl) * 100));

  // Determine nutritional targets based on user condition
  const isDiabetic = currentUser?.chronicConditions?.some(c => c.toLowerCase().includes('diabetes'));
  const isHypertensive = currentUser?.chronicConditions?.some(c => c.toLowerCase().includes('hypertension'));

  const calorieTarget = isDiabetic ? 1800 : isHypertensive ? 1950 : 2200;
  const carbTarget = isDiabetic ? 135 : 220; // Lower carbs for diabetics
  const proteinTarget = 75; // g
  const fatTarget = 50; // g
  const fiberTarget = isDiabetic ? 38 : 28; // Higher fiber for glycemic blunting

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fadeIn">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-700 to-cyan-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="max-w-2xl">
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md mb-3">
            <Utensils className="w-3.5 h-3.5" />
            <span>Clinical Nutrition & Hydration Analytics</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Personalized Macro & Water Intake Tracker
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-emerald-100 leading-relaxed">
            Nutritional guidelines and daily hydration targets dynamically adjusted for <strong className="text-white">{currentUser?.name || 'Patient'}</strong>.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left: Interactive Water Intake Flask */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm space-y-5 text-center flex flex-col items-center">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center justify-center space-x-2">
              <Droplet className="w-5 h-5 text-cyan-600" />
              <span>Daily Hydration Goal</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Target: {targetWaterMl} ml (8–10 Glasses)</p>
          </div>

          {/* Water Flask Graphic with Dynamic Liquid Fill */}
          <div className="relative w-36 h-56 bg-slate-100 rounded-3xl border-4 border-cyan-500/80 overflow-hidden flex flex-col justify-end shadow-inner">
            <div 
              className="w-full bg-gradient-to-t from-cyan-600 to-sky-400 transition-all duration-700 relative flex items-center justify-center"
              style={{ height: `${waterPercent}%` }}
            >
              <span className="text-xs font-black text-white drop-shadow-md">
                {waterPercent}%
              </span>
            </div>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-black text-slate-900 font-mono drop-shadow-sm">
                {waterMl} <span className="text-xs">ml</span>
              </span>
            </div>
          </div>

          {/* Water Quick Action Buttons */}
          <div className="space-y-2 w-full">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => addWater(250)}
                className="py-2.5 px-3 bg-cyan-50 hover:bg-cyan-100 text-cyan-800 font-extrabold text-xs rounded-xl border border-cyan-200 transition-all flex items-center justify-center space-x-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+250 ml (1 Glass)</span>
              </button>

              <button
                onClick={() => addWater(500)}
                className="py-2.5 px-3 bg-cyan-600 hover:bg-cyan-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center justify-center space-x-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+500 ml (Bottle)</span>
              </button>
            </div>

            <button
              onClick={() => setWaterMl(0)}
              className="text-[11px] text-slate-400 hover:text-slate-600 pt-1"
            >
              Reset Hydration Today
            </button>
          </div>
        </div>

        {/* Right: Nutritional Macros & Disease-Calibrated Targets */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm space-y-5">
          
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 flex items-center space-x-2">
                <Apple className="w-5 h-5 text-emerald-600" />
                <span>Clinical Macro Targets</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Calibrated to: <strong className="text-slate-800">{currentUser?.chronicConditions?.[0] || 'General Maintenance'}</strong>
              </p>
            </div>

            <span className="text-xs font-black px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
              {calorieTarget} kcal / Day
            </span>
          </div>

          {/* 4 Macro Bars */}
          <div className="space-y-4">
            
            {/* Carbohydrates */}
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Carbohydrates (Low Glycemic Complex)</span>
                <span className="font-mono text-emerald-700">{carbTarget}g ({Math.round((carbTarget * 4 / calorieTarget) * 100)}%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-2.5 rounded-full" style={{ width: `${Math.round((carbTarget * 4 / calorieTarget) * 100)}%` }}></div>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Source: Millets (Ragi, Jowar), steel-cut oats, quinoa, brown rice</p>
            </div>

            {/* Protein */}
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Lean Protein</span>
                <span className="font-mono text-blue-700">{proteinTarget}g ({Math.round((proteinTarget * 4 / calorieTarget) * 100)}%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-2.5 rounded-full" style={{ width: `${Math.round((proteinTarget * 4 / calorieTarget) * 100)}%` }}></div>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Source: Sprouted pulses, paneer, tofu, eggs, skinless poultry</p>
            </div>

            {/* Healthy Fats */}
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Healthy Unsaturated Fats</span>
                <span className="font-mono text-amber-700">{fatTarget}g ({Math.round((fatTarget * 9 / calorieTarget) * 100)}%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-2.5 rounded-full" style={{ width: `${Math.round((fatTarget * 9 / calorieTarget) * 100)}%` }}></div>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Source: Almonds, walnuts, chia seeds, virgin olive oil, cold-pressed mustard oil</p>
            </div>

            {/* Dietary Fiber */}
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Soluble & Insoluble Dietary Fiber</span>
                <span className="font-mono text-purple-700">{fiberTarget}g / Day</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-purple-500 h-2.5 rounded-full" style={{ width: '85%' }}></div>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Source: Psyllium husk, methi seeds, leafy greens, flaxseeds</p>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
