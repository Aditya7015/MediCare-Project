import React, { useState, useEffect, useRef } from 'react';
import { 
  AlertTriangle, 
  PhoneCall, 
  MapPin, 
  Heart, 
  Volume2, 
  VolumeX, 
  ShieldAlert, 
  CheckCircle2, 
  Activity, 
  Cross, 
  Zap, 
  Flame, 
  Radio,
  Clock,
  Navigation
} from 'lucide-react';
import { triggerSOS, fetchEmergencyStatus, fetchTraumaCenters, fetchFirstAidProtocols } from '../services/api';

export default function EmergencySOS({ emergencyActive, setEmergencyActive }) {
  const [sosData, setSosData] = useState(null);
  const [traumaCenters, setTraumaCenters] = useState([]);
  const [firstAidProtocols, setFirstAidProtocols] = useState([]);
  const [selectedProtocol, setSelectedProtocol] = useState(null);
  const [sirenPlaying, setSirenPlaying] = useState(false);
  
  // CPR Metronome state
  const [cprActive, setCprActive] = useState(false);
  const [cprBeat, setCprBeat] = useState(false);
  const audioCtxRef = useRef(null);
  const metronomeIntervalRef = useRef(null);

  // Poll for ambulance live telemetry if emergency is active
  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    let interval = null;
    if (sosData && sosData.sosId) {
      interval = setInterval(async () => {
        try {
          const res = await fetchEmergencyStatus(sosData.sosId);
          if (res.success && res.data) {
            setSosData(res.data);
          }
        } catch (e) {
          console.warn('Telemetry poll error:', e);
        }
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [sosData]);

  const loadInitialData = async () => {
    try {
      const traumaRes = await fetchTraumaCenters();
      if (traumaRes.success) setTraumaCenters(traumaRes.centers);

      const faRes = await fetchFirstAidProtocols();
      if (faRes.success) {
        setFirstAidProtocols(faRes.protocols);
        setSelectedProtocol(faRes.protocols[0]);
      }
    } catch (err) {
      console.error('Error loading emergency data:', err);
    }
  };

  // Synthesize sound via Web Audio API for Siren and CPR Metronome
  const playBeep = (freq = 800, type = 'sine', duration = 0.1) => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio synthesis note:', e);
    }
  };

  const handleTriggerSOS = async () => {
    try {
      const res = await triggerSOS({
        emergencyType: 'Critical Medical Emergency - Priority Red',
        patientDetails: { name: 'Emergency Caller', age: 30 }
      });
      if (res.success) {
        setSosData(res.data);
        setEmergencyActive(true);
        // Play alert beep
        playBeep(900, 'sawtooth', 0.5);
      }
    } catch (err) {
      alert(err.message || 'SOS dispatch failed');
    }
  };

  const toggleCprMetronome = () => {
    if (cprActive) {
      clearInterval(metronomeIntervalRef.current);
      setCprActive(false);
    } else {
      setCprActive(true);
      // 110 beats per minute = 1 beat every ~545ms
      metronomeIntervalRef.current = setInterval(() => {
        setCprBeat(prev => !prev);
        playBeep(1000, 'triangle', 0.08);
      }, 545);
    }
  };

  useEffect(() => {
    return () => {
      if (metronomeIntervalRef.current) clearInterval(metronomeIntervalRef.current);
    };
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn">
      
      {/* High-Alert Emergency Header */}
      <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-800 rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden emergency-glow">
        <div className="max-w-2xl relative z-10">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-white/20 text-xs font-extrabold backdrop-blur-md mb-3 text-red-100">
            <span className="w-2.5 h-2.5 rounded-full bg-red-200 animate-ping"></span>
            <span>CRITICAL EMERGENCY DISPATCH & AMBULANCE SYSTEM</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
            1-Tap Emergency SOS & Live GPS Ambulance
          </h1>
          <p className="mt-2 text-sm sm:text-base text-red-100/90 leading-relaxed">
            Instant ambulance dispatch with Advanced Cardiac Life Support (ACLS), direct hospital trauma bed allocation, and emergency first-aid protocols.
          </p>
        </div>

        {/* Quick Emergency Helplines */}
        <div className="mt-6 pt-5 border-t border-red-500/40 flex flex-wrap items-center gap-3">
          <a
            href="tel:108"
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-white text-red-700 hover:bg-red-50 text-xs font-extrabold shadow-md transition-transform hover:scale-105"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>108 Ambulance Hotline</span>
          </a>

          <a
            href="tel:112"
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-red-900/60 hover:bg-red-900 text-white text-xs font-bold border border-red-400/40 transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>112 National Emergency</span>
          </a>

          <a
            href="tel:1066"
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-red-900/60 hover:bg-red-900 text-white text-xs font-bold border border-red-400/40 transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>1066 Apollo Trauma Care</span>
          </a>
        </div>
      </div>

      {/* SOS TRIGGER / ACTIVE TRACKER SECTION */}
      {!sosData ? (
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-lg text-center space-y-6">
          <div className="max-w-md mx-auto">
            <h2 className="text-xl font-extrabold text-slate-900">
              Trigger Immediate Emergency Ambulance
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Press the red button below to dispatch the nearest ACLS ambulance with oxygen and trauma paramedic.
            </p>
          </div>

          {/* Huge Animated SOS Button */}
          <div className="py-4">
            <button
              onClick={handleTriggerSOS}
              className="w-44 h-44 rounded-full bg-gradient-to-tr from-red-600 to-rose-500 hover:from-red-700 hover:to-rose-600 text-white font-black text-3xl shadow-2xl shadow-red-600/50 emergency-glow transition-transform hover:scale-105 active:scale-95 flex flex-col items-center justify-center mx-auto space-y-1"
            >
              <AlertTriangle className="w-12 h-12 animate-pulse" />
              <span>SOS</span>
              <span className="text-[11px] font-bold tracking-widest uppercase opacity-90">EMERGENCY</span>
            </button>
          </div>

          <p className="text-xs text-slate-400">
            Current Simulated GPS: 28.5355° N, 77.2410° E • South Extension, New Delhi
          </p>
        </div>
      ) : (
        /* ACTIVE DISPATCHED AMBULANCE LIVE TRACKER */
        <div className="bg-white rounded-3xl border-2 border-red-500 shadow-2xl overflow-hidden animate-fadeIn">
          
          {/* Tracker Header */}
          <div className="bg-gradient-to-r from-red-700 to-rose-700 p-5 text-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <span className="w-3 h-3 rounded-full bg-white animate-ping"></span>
              <div>
                <span className="text-[10px] font-bold text-red-200 uppercase tracking-widest">
                  STATUS: {sosData.status.replace(/_/g, ' ')}
                </span>
                <h3 className="text-lg font-black tracking-tight">
                  Ambulance Dispatched: {sosData.ambulance.vehicleNumber}
                </h3>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs text-red-100">ETA Arrival:</span>
              <span className="text-xl font-black bg-white text-red-700 px-3 py-1 rounded-xl shadow-md font-mono">
                {sosData.etaMinutes > 0 ? `${sosData.etaMinutes} MINS` : 'ARRIVED'}
              </span>
            </div>
          </div>

          {/* Interactive Live Route Map Simulation */}
          <div className="p-6 bg-slate-950 text-white relative overflow-hidden">
            <div className="text-xs font-semibold text-slate-400 mb-3 flex items-center justify-between">
              <span className="flex items-center space-x-1.5">
                <Navigation className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
                <span>Live GPS Road Route Telemetry (Updating every 3s)</span>
              </span>
              <span className="text-emerald-400 font-mono font-bold">
                Distance: {sosData.distanceKm} km away
              </span>
            </div>

            {/* Simulated Animated Road Map SVG */}
            <div className="relative h-44 bg-slate-900 rounded-2xl border border-slate-800 p-4 flex flex-col justify-between overflow-hidden">
              
              {/* Road Lane Graphic */}
              <div className="absolute inset-x-0 top-1/2 transform -translate-y-1/2 h-16 bg-slate-800 border-y-2 border-dashed border-slate-700 flex items-center">
                <div className="w-full border-t border-dashed border-amber-400/50"></div>
              </div>

              {/* Patient Location Pin */}
              <div className="relative z-10 flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-xs shadow-lg animate-pulse">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-200">Patient Emergency Location</span>
                  <p className="text-[10px] text-slate-400">{sosData.userLocation.address}</p>
                </div>
              </div>

              {/* Moving Ambulance Graphic on the Road */}
              <div 
                className="relative z-20 flex items-center space-x-2 transition-all duration-1000 ease-out"
                style={{ 
                  transform: `translateX(${Math.min(85, Math.max(5, 100 - sosData.routeProgressPercent))}%)` 
                }}
              >
                <div className="w-12 h-12 rounded-2xl bg-white text-red-600 flex items-center justify-center shadow-xl border-2 border-red-500 animate-bounce-gentle">
                  <Activity className="w-6 h-6 animate-pulse text-red-600" />
                </div>
                <div className="bg-slate-900/90 backdrop-blur-md px-2.5 py-1 rounded-lg border border-red-500/50 text-[10px] whitespace-nowrap">
                  <strong className="text-white">{sosData.ambulance.vehicleNumber}</strong>
                  <span className="text-red-400 block">{sosData.ambulance.category}</span>
                </div>
              </div>

              {/* Hospital Origin */}
              <div className="relative z-10 flex items-center justify-end space-x-2 text-right">
                <div>
                  <span className="text-[11px] font-bold text-slate-200">{sosData.ambulance.assignedHospital}</span>
                  <p className="text-[10px] text-slate-400">Emergency Trauma Base</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-lg">
                  <Cross className="w-4 h-4" />
                </div>
              </div>

            </div>

            {/* Paramedic & Equipment Details */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs">
                <span className="text-slate-400 block text-[10px]">Onboard Lead Paramedic</span>
                <span className="font-bold text-white">{sosData.ambulance.paramedicName}</span>
                <a 
                  href={`tel:${sosData.ambulance.paramedicPhone}`}
                  className="mt-1 inline-flex items-center space-x-1 text-emerald-400 text-[11px] font-bold"
                >
                  <PhoneCall className="w-3 h-3" />
                  <span>Call Paramedic</span>
                </a>
              </div>

              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs">
                <span className="text-slate-400 block text-[10px]">Life Support Equipment</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {sosData.ambulance.equipment.map((eq, i) => (
                    <span key={i} className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                      ✓ {eq}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs">
                <span className="text-slate-400 block text-[10px]">Destination Emergency Center</span>
                <span className="font-bold text-white">{sosData.ambulance.assignedHospital}</span>
                <span className="text-[10px] text-slate-400 block">Emergency ER Alerted & Prepared</span>
              </div>
            </div>

          </div>

          {/* Reset / Complete Emergency Button */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Paramedic unit DL-01-AMB-4092 has your real-time GPS coordinates. Keep phone line open.
            </span>
            <button
              onClick={() => {
                setSosData(null);
                setEmergencyActive(false);
              }}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl text-xs transition-colors"
            >
              Stand Down / Reset SOS
            </button>
          </div>

        </div>
      )}

      {/* NEAREST LEVEL-1 TRAUMA CENTERS & ICU BEDS */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
          <Activity className="w-5 h-5 text-red-600" />
          <span>Nearest Level-1 Trauma Centers & ICU Bed Availability</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {traumaCenters.map((tc) => (
            <div key={tc.id} className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between">
                  <h3 className="text-sm font-bold text-slate-900">{tc.name}</h3>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    {tc.distanceKm} km ({tc.driveEtaMins}m)
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">{tc.address}</p>

                {/* Bed Availability Grid */}
                <div className="mt-3 grid grid-cols-2 gap-2 p-2.5 bg-slate-50 rounded-xl text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">ICU Beds Available</span>
                    <span className="font-extrabold text-emerald-700 text-sm">{tc.icuBedsAvailable} / {tc.icuBedsTotal}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Ventilator Beds</span>
                    <span className="font-extrabold text-teal-700 text-sm">{tc.ventilatorBedsAvailable} Ready</span>
                  </div>
                </div>

                {/* Blood Bank Availability Status */}
                <div className="mt-3 pt-2 border-t border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Blood Bank Units Status:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(tc.bloodBankStatus).slice(0, 4).map(([group, status], i) => (
                      <span key={i} className="text-[9px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                        <strong>{group}</strong>: {status}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center space-x-2">
                <a
                  href={`tel:${tc.phone}`}
                  className="flex-1 py-2 px-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5 transition-colors shadow-sm"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call ER ({tc.phone})</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CRITICAL FIRST-AID GUIDES & INTERACTIVE CPR METRONOME */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
              <Heart className="w-5 h-5 text-red-600" />
              <span>Interactive Life-Saving First Aid Protocols</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Instant step-by-step guidance while waiting for the ambulance.
            </p>
          </div>

          {/* CPR METRONOME AUDIO BEAT BUTTON */}
          <button
            onClick={toggleCprMetronome}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center space-x-2 shadow-md transition-all ${
              cprActive
                ? 'bg-red-600 text-white emergency-glow scale-105'
                : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
            }`}
          >
            <Heart className={`w-4 h-4 ${cprActive ? 'animate-ping' : ''}`} />
            <span>{cprActive ? 'Stop CPR Audio Beats (110 BPM)' : 'Start CPR Metronome Audio (110 BPM)'}</span>
          </button>
        </div>

        {/* CPR Metronome Pulse Animation when Active */}
        {cprActive && (
          <div className="p-4 bg-red-50 rounded-2xl border border-red-200 flex items-center justify-between animate-fadeIn">
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white transition-all ${
                cprBeat ? 'bg-red-600 scale-125' : 'bg-red-400 scale-95'
              }`}>
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-red-900 block">CPR Compressions Rhythm Active: 110 BPM</span>
                <span className="text-[11px] text-red-700">Push chest hard and fast on every beat (2 inches deep).</span>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-red-800">Stayin' Alive Tempo</span>
          </div>
        )}

        {/* Protocol Selector Tabs */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          {firstAidProtocols.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedProtocol(p)}
              className={`text-xs px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition-all border ${
                selectedProtocol?.id === p.id
                  ? 'bg-red-600 text-white border-red-600 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {p.title}
            </button>
          ))}
        </div>

        {/* Selected Protocol Steps */}
        {selectedProtocol && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">{selectedProtocol.title}</h3>
              <span className="text-xs font-bold text-red-700 bg-red-50 px-2.5 py-0.5 rounded-full border border-red-200">
                {selectedProtocol.urgency}
              </span>
            </div>

            <div className="space-y-2.5">
              {selectedProtocol.steps.map((st) => (
                <div key={st.step} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                    {st.step}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{st.action}</h4>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{st.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
