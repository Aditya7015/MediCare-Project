import React, { useState, useEffect } from 'react';
import { 
  Video, 
  MapPin, 
  Star, 
  Clock, 
  Calendar, 
  User, 
  Check, 
  ShieldCheck, 
  Search, 
  Filter,
  PhoneCall,
  FileCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { fetchDoctors, fetchAppointments, bookAppointment } from '../services/api';
import VideoConsultationRoom from './VideoConsultationRoom';

export default function DoctorConsultation({
  preselectedSpecialty = 'All',
  preloadedSymptoms = '',
  currentUser = null,
  onOpenVirtualDoctor = null
}) {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState(preselectedSpecialty);
  const [consultationFilter, setConsultationFilter] = useState('All'); // 'All' | 'online' | 'offline'
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Booking Modal State
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingType, setBookingType] = useState('online'); // 'online' | 'offline'
  const [selectedSlot, setSelectedSlot] = useState('');
  const [patientDetails, setPatientDetails] = useState({
    name: currentUser?.name || 'Aarav Sharma',
    age: currentUser?.age || 26,
    phone: currentUser?.emergencyContact || '+91 98765 43210',
    symptoms: preloadedSymptoms || 'Follow-up consultation for fever and throat symptoms'
  });

  useEffect(() => {
    setSelectedSpecialty(preselectedSpecialty || 'All');
  }, [preselectedSpecialty]);

  useEffect(() => {
    if (preloadedSymptoms || currentUser) {
      setPatientDetails((prev) => ({
        ...prev,
        name: currentUser?.name || prev.name,
        age: currentUser?.age || prev.age,
        phone: currentUser?.emergencyContact || prev.phone,
        symptoms: preloadedSymptoms || prev.symptoms
      }));
    }
  }, [preloadedSymptoms, currentUser]);

  // Active Video Room State
  const [activeVideoSession, setActiveVideoSession] = useState(null);

  useEffect(() => {
    loadData();
  }, [selectedSpecialty, consultationFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const docRes = await fetchDoctors(selectedSpecialty, consultationFilter);
      if (docRes.success) setDoctors(docRes.doctors);

      const aptRes = await fetchAppointments();
      if (aptRes.success) setAppointments(aptRes.appointments);
    } catch (err) {
      console.error('Error loading doctors:', err);
    } finally {
      setLoading(false);
    }
  };

  const openBookingModal = (doctor) => {
    setSelectedDoctor(doctor);
    setSelectedSlot(doctor.slots[0] || '11:30 AM');
    setBookingType('online');
    setIsBookingModalOpen(true);
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!selectedDoctor) return;

    try {
      const payload = {
        doctorId: selectedDoctor.id,
        patientName: patientDetails.name,
        patientAge: patientDetails.age,
        patientPhone: patientDetails.phone,
        consultationType: bookingType,
        timeSlot: selectedSlot,
        symptoms: patientDetails.symptoms
      };

      const res = await bookAppointment(payload);
      if (res.success) {
        setIsBookingModalOpen(false);
        // Confetti explosion
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 }
        });
        // Reload appointments
        const updatedApts = await fetchAppointments();
        if (updatedApts.success) setAppointments(updatedApts.appointments);
      }
    } catch (err) {
      alert(err.message || 'Booking failed');
    }
  };

  const specialties = [
    'All',
    'Cardiologist',
    'General Physician',
    'Endocrinologist',
    'Dermatologist',
    'Pulmonologist',
    'Pediatrician'
  ];

  const filteredDoctors = doctors.filter(doc => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      doc.name.toLowerCase().includes(q) ||
      doc.specialty.toLowerCase().includes(q) ||
      doc.hospital.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-teal-700 via-emerald-700 to-teal-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md mb-3">
            <Video className="w-3.5 h-3.5" />
            <span>Instant Telehealth & Hospital Outpatient Booking</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Consult Verified Top Medical Specialists
          </h1>
          <p className="mt-2 text-sm sm:text-base text-teal-100 leading-relaxed">
            Connect with board-certified doctors via encrypted HD video calls in minutes, or book an in-person hospital visit at top partner institutions (Apollo, Max, Fortis).
          </p>
        </div>

        {onOpenVirtualDoctor && (
          <div className="bg-slate-950/35 backdrop-blur-md border border-white/20 rounded-2xl p-4 max-w-xs space-y-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 block">
              ⚡ Zero Wait Time
            </span>
            <p className="text-xs text-white font-semibold leading-snug">
              Want immediate face-to-face clinical triage right now? Talk with our Live Virtual Video AI Doctor!
            </p>
            <button
              onClick={onOpenVirtualDoctor}
              className="w-full py-2.5 px-4 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold rounded-xl transition-all flex items-center justify-center space-x-1.5 shadow-md"
            >
              <Video className="w-4 h-4" />
              <span>Start Virtual AI Video Call</span>
            </button>
          </div>
        )}
      </div>

      {/* Active Consultations Bar (If any booked) */}
      {appointments.length > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span>Your Scheduled Consultations ({appointments.length})</span>
            </h3>
            <span className="text-xs text-slate-400">Instant Access Room</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {appointments.map((apt) => (
              <div 
                key={apt.id} 
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3 hover:bg-emerald-50/30 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <img 
                    src={apt.doctorAvatar} 
                    alt={apt.doctorName} 
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 shadow-sm"
                  />
                  <div>
                    <div className="flex items-center space-x-1.5">
                      <span className="text-xs font-bold text-slate-900">{apt.doctorName}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                        apt.consultationType === 'online' ? 'bg-teal-100 text-teal-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {apt.consultationType === 'online' ? 'Video Call' : 'In-Clinic'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{apt.doctorSpecialty}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      📅 {apt.date} • {apt.timeSlot}
                    </p>
                  </div>
                </div>

                <div>
                  {apt.consultationType === 'online' ? (
                    <button
                      onClick={() => setActiveVideoSession(apt)}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center space-x-1.5 transition-transform hover:scale-105"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Join Call</span>
                    </button>
                  ) : (
                    <span className="px-3 py-1.5 bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg">
                      Clinic Slot
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters and Search Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Search box */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search doctor, hospital, condition..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Consultation Type Toggle */}
          <div className="flex items-center space-x-1 bg-white p-1 rounded-xl border border-slate-200 shadow-sm w-full sm:w-auto">
            {['All', 'online', 'offline'].map((type) => (
              <button
                key={type}
                onClick={() => setConsultationFilter(type)}
                className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                  consultationFilter === type
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {type === 'online' ? 'Online Video' : type === 'offline' ? 'Clinic Visit' : 'All Modes'}
              </button>
            ))}
          </div>
        </div>

        {/* Specialty Filter Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          {specialties.map((spec) => (
            <button
              key={spec}
              onClick={() => setSelectedSpecialty(spec)}
              className={`text-xs px-3.5 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all border ${
                selectedSpecialty === spec
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-400 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>
      </div>

      {/* Doctor Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDoctors.map((doctor) => (
          <div
            key={doctor.id}
            className="bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
          >
            <div className="p-5 space-y-4">
              
              {/* Doctor Head Info */}
              <div className="flex items-start space-x-3.5">
                <img
                  src={doctor.avatar}
                  alt={doctor.name}
                  className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-sm group-hover:scale-105 transition-transform"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-1.5">
                    <h3 className="text-sm font-bold text-slate-900 truncate">{doctor.name}</h3>
                    <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  </div>
                  <p className="text-xs font-medium text-emerald-700 truncate">{doctor.specialty}</p>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">{doctor.hospital}</p>
                  
                  {/* Rating & Experience */}
                  <div className="flex items-center space-x-2 mt-1.5 text-xs">
                    <span className="flex items-center space-x-0.5 text-amber-600 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      <span>{doctor.rating}</span>
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="text-slate-500">{doctor.experienceYears}+ yrs exp</span>
                  </div>
                </div>
              </div>

              {/* Bio summary */}
              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {doctor.about}
              </p>

              {/* Fees breakdown */}
              <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 rounded-xl text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Video Call Fee</span>
                  <span className="font-bold text-slate-800">₹{doctor.videoFee}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">In-Clinic Visit</span>
                  <span className="font-bold text-slate-800">₹{doctor.clinicFee}</span>
                </div>
              </div>

              {/* Next slot badge */}
              <div className="flex items-center space-x-1.5 text-xs text-slate-600">
                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                <span>Next slot: <strong className="text-slate-800">{doctor.nextSlot}</strong></span>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-4 bg-slate-50/60 border-t border-slate-100 flex items-center gap-2">
              <button
                onClick={() => openBookingModal(doctor)}
                className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center space-x-1.5"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Book Appointment</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Booking Modal */}
      {isBookingModalOpen && selectedDoctor && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-fadeIn">
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Book Doctor Consultation
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              With {selectedDoctor.name} ({selectedDoctor.specialty})
            </p>

            <form onSubmit={handleConfirmBooking} className="space-y-4">
              
              {/* Consultation Type Selector */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Consultation Mode</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBookingType('online')}
                    className={`p-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center space-x-2 ${
                      bookingType === 'online'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-500'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <Video className="w-4 h-4 text-emerald-600" />
                    <span>Video Call (₹{selectedDoctor.videoFee})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBookingType('offline')}
                    className={`p-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center space-x-2 ${
                      bookingType === 'offline'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-500'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    <span>In-Clinic (₹{selectedDoctor.clinicFee})</span>
                  </button>
                </div>
              </div>

              {/* Time Slots */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">Select Time Slot</label>
                <div className="grid grid-cols-3 gap-2">
                  {selectedDoctor.slots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all ${
                        selectedSlot === slot
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              {/* Patient Name & Phone */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Patient Name</label>
                  <input
                    type="text"
                    required
                    value={patientDetails.name}
                    onChange={(e) => setPatientDetails({ ...patientDetails, name: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Patient Age</label>
                  <input
                    type="number"
                    required
                    value={patientDetails.age}
                    onChange={(e) => setPatientDetails({ ...patientDetails, age: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800"
                  />
                </div>
              </div>

              {/* Symptoms summary */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Health Concerns / Notes</label>
                <input
                  type="text"
                  value={patientDetails.symptoms}
                  onChange={(e) => setPatientDetails({ ...patientDetails, symptoms: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-800"
                  placeholder="Reason for consultation..."
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsBookingModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20"
                >
                  Confirm & Book Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Live Telehealth Video Consultation Room */}
      {activeVideoSession && (
        <VideoConsultationRoom
          appointment={activeVideoSession}
          onClose={() => setActiveVideoSession(null)}
        />
      )}

    </div>
  );
}
