import React from 'react';
import { 
  HeartPulse, 
  Stethoscope, 
  Pill, 
  AlertTriangle, 
  Settings, 
  ShoppingCart, 
  Menu, 
  X, 
  TrendingUp, 
  ShieldAlert, 
  User, 
  ChevronDown,
  Scan,
  Clock,
  Brain,
  Utensils,
  BookOpen,
  Activity,
  Zap,
  Video,
  LogOut,
  LogIn,
  Layers
} from 'lucide-react';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  cartCount, 
  setIsCartOpen, 
  setIsSettingsOpen, 
  emergencyActive,
  currentUser,
  setIsUserModalOpen,
  setIsGlossaryOpen,
  setIsDocsOpen,
  isAuthenticated,
  onOpenAuthModal,
  onLogout
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const navItems = [
    { id: 'diagnosis', label: 'AI Diagnosis', icon: HeartPulse },
    { id: 'virtual_doctor', label: 'AI Video Doctor', icon: Video, badge: 'Live HD' },
    { id: 'calculator', label: 'Risk & Longevity', icon: Activity, badge: '⚡ AI' },
    { id: 'graphs', label: 'Vitals Graphs', icon: TrendingUp, badge: 'Live' },
    { id: 'radiology', label: 'Radiology PACS', icon: Scan, badge: 'X-Ray/MRI' },
    { id: 'pills', label: 'Pill Reminder', icon: Clock, badge: 'Chime' },
    { id: 'mindcare', label: 'MindCare', icon: Brain, badge: '4-7-8' },
    { id: 'nutrition', label: 'Nutrition & Water', icon: Utensils },
    { id: 'doctors', label: 'Telehealth', icon: Stethoscope },
    { id: 'medicines', label: '10-Min Meds', icon: Pill, badge: '⚡ 10m' },
    { id: 'interactions', label: 'Drug Safety', icon: ShieldAlert },
    { id: 'emergency', label: 'Emergency SOS', icon: AlertTriangle, isEmergency: true },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div 
            onClick={() => setActiveTab('diagnosis')}
            className="flex items-center space-x-2.5 cursor-pointer group flex-shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <HeartPulse className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-xl font-extrabold bg-gradient-to-r from-emerald-700 to-teal-600 bg-clip-text text-transparent">
                  MediCare
                </span>
                <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  AI 2.0
                </span>
                <span className="hidden lg:inline-flex items-center space-x-1 text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 shadow-sm border border-amber-300">
                  <Zap className="w-2.5 h-2.5 fill-amber-950" />
                  <span>Groq 120B Live</span>
                </span>
              </div>
              <p className="text-[9px] text-slate-400 hidden xl:block">
                Clinical Diagnostics • Telehealth • 10-Min Delivery
              </p>
            </div>
          </div>

          {/* Desktop Nav Items (Scrollable horizontally) */}
          <nav className="hidden xl:flex items-center space-x-1 overflow-x-auto max-w-[58%] py-1 scrollbar-none">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              if (item.isEmergency) {
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab('emergency')}
                    className={`relative flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm flex-shrink-0 ${
                      emergencyActive
                        ? 'bg-red-600 text-white emergency-glow animate-pulse'
                        : isActive
                        ? 'bg-red-500 text-white shadow-red-500/30'
                        : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                    </span>
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex-shrink-0 ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="text-[9px] bg-slate-100 text-slate-700 font-bold px-1.5 py-0.2 rounded-full border border-slate-200">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center space-x-2">
            
            {/* Multi-User Profile Switcher */}
            {currentUser && (
              <button
                onClick={() => setIsUserModalOpen(true)}
                className="flex items-center space-x-1.5 py-1.5 px-2.5 rounded-xl border border-slate-200 hover:border-emerald-300 bg-slate-50 hover:bg-emerald-50/50 transition-all text-left"
                title="Switch Patient / Family Member"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-lg object-cover border border-slate-200"
                />
                <div className="hidden sm:block">
                  <span className="text-xs font-bold text-slate-800">
                    {currentUser.name.split(' ')[0]}
                  </span>
                  <span className="text-[9px] px-1 ml-1 rounded bg-slate-200 text-slate-600 font-bold">
                    {currentUser.relation}
                  </span>
                </div>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
            )}

            {/* Architecture & Scaling Docs Button */}
            <button
              onClick={() => setIsDocsOpen && setIsDocsOpen(true)}
              className="hidden sm:flex items-center space-x-1 px-2.5 py-2 rounded-xl text-indigo-700 hover:bg-indigo-50 border border-indigo-200/80 text-xs font-bold transition-colors"
              title="Interactive System Architecture & Scaling Docs"
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Docs</span>
            </button>

            {/* Medical Glossary Dictionary Button */}
            <button
              onClick={() => setIsGlossaryOpen(true)}
              className="p-2 rounded-xl text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 border border-slate-200 transition-colors"
              title="Medical Terms Dictionary"
            >
              <BookOpen className="w-4 h-4" />
            </button>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 rounded-xl text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 border border-slate-200 transition-colors"
              title="View Medicine Cart"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-emerald-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-md animate-bounce">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Settings button */}
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors"
              title="AI Settings & API Key"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Login / Logout Action */}
            {isAuthenticated ? (
              <button
                onClick={onLogout}
                className="flex items-center space-x-1 px-2.5 py-2 rounded-xl text-red-600 hover:bg-red-50 border border-red-200/80 text-xs font-bold transition-colors"
                title="Logout securely"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Logout</span>
              </button>
            ) : (
              <button
                onClick={onOpenAuthModal}
                className="flex items-center space-x-1 px-2.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-sm"
                title="Sign In / Register"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            {/* Mobile / Tablet menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Sub-navigation pill bar on medium screens */}
      <div className="hidden md:flex xl:hidden border-t border-slate-100 px-4 py-2 bg-slate-50/80 overflow-x-auto space-x-1.5 scrollbar-none text-xs">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all ${
                item.isEmergency
                  ? 'bg-red-500 text-white font-bold'
                  : isActive
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-semibold ${
                  item.isEmergency
                    ? 'bg-red-500 text-white font-bold'
                    : isActive
                    ? 'bg-emerald-50 text-emerald-800 font-bold border border-emerald-200'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
