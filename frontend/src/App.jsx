import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import DiagnosticScanner from './components/DiagnosticScanner';
import DoctorConsultation from './components/DoctorConsultation';
import MedicineStore from './components/MedicineStore';
import EmergencySOS from './components/EmergencySOS';
import VitalsAnalyticsGraphs from './components/VitalsAnalyticsGraphs';
import DrugInteractionChecker from './components/DrugInteractionChecker';
import MultiUserManagerModal from './components/MultiUserManagerModal';
import AIChatbotWidget from './components/AIChatbotWidget';
import SettingsModal from './components/SettingsModal';
import RadiologyScanViewer from './components/RadiologyScanViewer';
import SmartPillReminder from './components/SmartPillReminder';
import MindCareMentalHealth from './components/MindCareMentalHealth';
import NutritionWaterTracker from './components/NutritionWaterTracker';
import MedicalGlossaryModal from './components/MedicalGlossaryModal';
import HealthRiskCalculator from './components/HealthRiskCalculator';
import AuthModal from './components/AuthModal';
import VirtualAIDoctorRoom from './components/VirtualAIDoctorRoom';
import ArchitectureDocsModal from './components/ArchitectureDocsModal';
import { HeartPulse, PhoneCall, TrendingUp, ShieldAlert, Sparkles, BookOpen, Video, Stethoscope, Pill, Activity, Droplet, Layers } from 'lucide-react';
import { fetchFamilyProfiles, fetchAuthSession, logoutUser } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('diagnosis');
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [emergencyActive, setEmergencyActive] = useState(false);

  // Auth State (Login, Signup, Logout)
  const [authAccount, setAuthAccount] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [guestMode, setGuestMode] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);

  // Multi-User Family State
  const [familyProfiles, setFamilyProfiles] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  // Cross-tab interaction helpers
  const [preselectedSpecialty, setPreselectedSpecialty] = useState('All');
  const [preloadedSymptoms, setPreloadedSymptoms] = useState('');
  const [searchPreload, setSearchPreload] = useState('');

  // User Settings
  const [userApiKey, setUserApiKey] = useState('');

  useEffect(() => {
    const savedKey = localStorage.getItem('medicare_gemini_key');
    if (savedKey) setUserApiKey(savedKey);

    initializeSession();
  }, []);

  const initializeSession = async () => {
    setAuthChecking(true);
    try {
      const session = await fetchAuthSession();
      await loadFamilyProfiles(session?.userProfile);
      if (session && session.account) {
        setAuthAccount(session.account);
        setIsAuthenticated(true);
        if (session.userProfile) setCurrentUser(session.userProfile);
      }
    } catch (err) {
      console.warn('Session init error:', err);
      await loadFamilyProfiles();
    } finally {
      setAuthChecking(false);
    }
  };

  const loadFamilyProfiles = async (preferredUser = null) => {
    try {
      const res = await fetchFamilyProfiles();
      if (res.success && res.users && res.users.length > 0) {
        setFamilyProfiles(res.users);
        setCurrentUser(preferredUser || res.users[0]);
      }
    } catch (err) {
      console.warn('Failed to load family profiles:', err);
    }
  };

  const handleAuthSuccess = async (authResult) => {
    setAuthAccount(authResult.account);
    setIsAuthenticated(true);
    setGuestMode(false);
    setShowAuthModal(false);
    await loadFamilyProfiles(authResult.userProfile);
  };

  const handleLogout = async () => {
    await logoutUser();
    setAuthAccount(null);
    setIsAuthenticated(false);
    setGuestMode(false);
    setActiveTab('diagnosis');
  };

  const handleUpdateUserVitals = (updatedUser) => {
    setCurrentUser(updatedUser);
    setFamilyProfiles(prev => 
      prev.map(u => u.id === updatedUser.id ? updatedUser : u)
    );
  };

  const handleUserCreated = (newUser) => {
    setFamilyProfiles(prev => [...prev, newUser]);
  };

  const handleBookDoctorSpecialist = (specialist, symptomsNote = '') => {
    setPreselectedSpecialty(specialist || 'All');
    if (symptomsNote) setPreloadedSymptoms(symptomsNote);
    setActiveTab('doctors');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOrderMedicines = (medicineQuery) => {
    setSearchPreload(medicineQuery || '');
    setActiveTab('medicines');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good Morning';
    if (hr < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Show loading shimmer while checking token session
  if (authChecking) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-emerald-600 flex items-center justify-center animate-pulse shadow-xl">
          <HeartPulse className="w-8 h-8" />
        </div>
        <p className="text-sm font-bold tracking-wide text-emerald-300">Loading MediCare Personalized Vault...</p>
      </div>
    );
  }

  // Full-Screen Login / Register Portal when not authenticated and not guest
  if (!isAuthenticated && !guestMode) {
    return (
      <AuthModal
        isFullPage={true}
        onAuthSuccess={handleAuthSuccess}
        onClose={() => setGuestMode(true)}
      />
    );
  }

  const latestVital = currentUser?.vitalsHistory?.[currentUser.vitalsHistory.length - 1];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 selection:bg-emerald-500 selection:text-white">
      
      {/* Top Emergency Ticker if Emergency is active */}
      {emergencyActive && (
        <div className="bg-red-600 text-white text-xs font-bold py-2 px-4 text-center emergency-glow flex items-center justify-center space-x-2 animate-pulse sticky top-0 z-50">
          <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
          <span>CRITICAL ALERT: Emergency SOS active! ACLS Ambulance unit en-route.</span>
          <button 
            onClick={() => setActiveTab('emergency')}
            className="underline ml-2 hover:text-red-200"
          >
            View Live Telemetry →
          </button>
        </div>
      )}

      {/* Global Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartCount={cart.reduce((sum, i) => sum + i.quantity, 0)}
        setIsCartOpen={setIsCartOpen}
        setIsSettingsOpen={setIsSettingsOpen}
        emergencyActive={emergencyActive}
        currentUser={currentUser}
        setIsUserModalOpen={setIsUserModalOpen}
        setIsGlossaryOpen={setIsGlossaryOpen}
        setIsDocsOpen={setIsDocsOpen}
        isAuthenticated={isAuthenticated}
        onOpenAuthModal={() => setShowAuthModal(true)}
        onLogout={handleLogout}
      />

      {/* Main Page Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

        {/* Personalized Health Greeting & Interactive Quick-Launch Hub (on Home/Diagnosis tab) */}
        {activeTab === 'diagnosis' && currentUser && (
          <div className="mb-6 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4 animate-fadeIn">
            <div className="flex items-center space-x-4">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-200 shadow-sm"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    {getGreeting()}, {currentUser.name.split(' ')[0]}!
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold flex items-center space-x-1">
                    <Droplet className="w-2.5 h-2.5 fill-red-500" />
                    <span>{currentUser.bloodGroup}</span>
                  </span>
                  {isAuthenticated && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                      ✓ Verified Member
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-500">
                  {latestVital && (
                    <>
                      <span>BP: <strong className="text-slate-800">{latestVital.systolicBP}/{latestVital.diastolicBP}</strong></span>
                      <span>•</span>
                      <span>Sugar: <strong className="text-slate-800">{latestVital.fastingGlucose} mg/dL</strong></span>
                      <span>•</span>
                      <span>SpO₂: <strong className="text-emerald-700">{latestVital.spo2}%</strong></span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Interactive Quick Action Launchers */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setActiveTab('virtual_doctor')}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-700 hover:to-emerald-700 text-white text-xs font-extrabold shadow-md flex items-center space-x-1.5 transition-all"
              >
                <Video className="w-4 h-4" />
                <span>Talk to AI Video Doctor</span>
              </button>
              <button
                onClick={() => setActiveTab('doctors')}
                className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center space-x-1.5 transition-all"
              >
                <Stethoscope className="w-3.5 h-3.5 text-emerald-400" />
                <span>Real Specialist</span>
              </button>
              <button
                onClick={() => setActiveTab('graphs')}
                className="px-3.5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center space-x-1.5 transition-all"
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Vitals</span>
              </button>
            </div>
          </div>
        )}
        
        {/* TAB 1: AI Diagnosis & Reports */}
        {activeTab === 'diagnosis' && (
          <DiagnosticScanner
            onBookDoctor={handleBookDoctorSpecialist}
            onOrderMedicines={handleOrderMedicines}
            userApiKey={userApiKey}
            currentUser={currentUser}
          />
        )}

        {/* TAB: Virtual Video AI Doctor Studio */}
        {activeTab === 'virtual_doctor' && (
          <VirtualAIDoctorRoom
            currentUser={currentUser}
            userApiKey={userApiKey}
            onConnectHumanDoctor={(specialist, chiefComplaint) =>
              handleBookDoctorSpecialist(specialist, chiefComplaint)
            }
            onOrderMedicines={handleOrderMedicines}
          />
        )}

        {/* TAB: AI Health Risk & Longevity Calculator */}
        {activeTab === 'calculator' && (
          <HealthRiskCalculator
            currentUser={currentUser}
            onNavigateTab={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onAskBot={(prompt) => {
              window.dispatchEvent(new CustomEvent('medicare_ask_bot', { detail: { prompt } }));
            }}
          />
        )}

        {/* TAB 2: Vitals Analytics & Longitudinal Graphs */}
        {activeTab === 'graphs' && (
          <VitalsAnalyticsGraphs
            currentUser={currentUser}
            onUpdateUserVitals={handleUpdateUserVitals}
            onSwitchUser={() => setIsUserModalOpen(true)}
          />
        )}

        {/* TAB 3: AI Radiology & PACS Scan Viewer */}
        {activeTab === 'radiology' && (
          <RadiologyScanViewer />
        )}

        {/* TAB 4: Smart Pill Reminder & Schedule */}
        {activeTab === 'pills' && (
          <SmartPillReminder currentUser={currentUser} />
        )}

        {/* TAB 5: AI MindCare & 4-7-8 Breathing */}
        {activeTab === 'mindcare' && (
          <MindCareMentalHealth onBookDoctor={handleBookDoctorSpecialist} />
        )}

        {/* TAB 6: Clinical Nutrition & Hydration Tracker */}
        {activeTab === 'nutrition' && (
          <NutritionWaterTracker currentUser={currentUser} />
        )}

        {/* TAB 7: Doctor Telehealth & Video Room */}
        {activeTab === 'doctors' && (
          <DoctorConsultation
            preselectedSpecialty={preselectedSpecialty}
            preloadedSymptoms={preloadedSymptoms}
            currentUser={currentUser}
            onOpenVirtualDoctor={() => {
              setActiveTab('virtual_doctor');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* TAB 8: 10-Minute Medicine Store */}
        {activeTab === 'medicines' && (
          <MedicineStore
            cart={cart}
            setCart={setCart}
            isCartOpen={isCartOpen}
            setIsCartOpen={setIsCartOpen}
            searchPreload={searchPreload}
          />
        )}

        {/* TAB 9: AI Drug Interaction Checker */}
        {activeTab === 'interactions' && (
          <DrugInteractionChecker />
        )}

        {/* TAB 10: Emergency SOS & GPS Ambulance */}
        {activeTab === 'emergency' && (
          <EmergencySOS
            emergencyActive={emergencyActive}
            setEmergencyActive={setEmergencyActive}
          />
        )}

      </main>

      {/* Floating 24/7 AI Chatbot Assistant */}
      <AIChatbotWidget
        currentUser={currentUser}
        onNavigateTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        userApiKey={userApiKey}
      />

      {/* Multi-User Family Manager Modal */}
      {isUserModalOpen && (
        <MultiUserManagerModal
          users={familyProfiles}
          currentUser={currentUser}
          onSelectUser={(u) => setCurrentUser(u)}
          onUserCreated={handleUserCreated}
          onClose={() => setIsUserModalOpen(false)}
        />
      )}

      {/* Medical Glossary Dictionary Modal */}
      {isGlossaryOpen && (
        <MedicalGlossaryModal onClose={() => setIsGlossaryOpen(false)} />
      )}

      {/* Interactive Architecture & Scaling Docs Modal */}
      {isDocsOpen && (
        <ArchitectureDocsModal onClose={() => setIsDocsOpen(false)} />
      )}

      {/* Settings Modal */}
      {isSettingsOpen && (
        <SettingsModal
          userApiKey={userApiKey}
          setUserApiKey={setUserApiKey}
          userProfile={currentUser}
          setUserProfile={(p) => setCurrentUser(p)}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}

      {/* Auth Modal (Login / Signup when triggered from Guest Mode) */}
      {showAuthModal && (
        <AuthModal
          isFullPage={false}
          onAuthSuccess={handleAuthSuccess}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-8 px-4 sm:px-6 lg:px-8 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <HeartPulse className="w-4 h-4" />
            </div>
            <span className="font-bold text-slate-800">MediCare AI 2.0</span>
            <span>• College Health Tech Innovation Project</span>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsDocsOpen(true)}
              className="text-indigo-700 font-semibold hover:underline flex items-center space-x-1"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Architecture &amp; Scaling Docs</span>
            </button>
            <button
              onClick={() => setIsGlossaryOpen(true)}
              className="text-emerald-700 font-semibold hover:underline flex items-center space-x-1"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Medical Dictionary</span>
            </button>
            <span className="flex items-center space-x-1 text-red-600 font-semibold">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Emergency Helpline: 112 / 108</span>
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
