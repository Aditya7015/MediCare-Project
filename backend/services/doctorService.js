// Doctor Directory and Appointment Management Service

export const DOCTORS = [
  {
    id: 'doc-1',
    name: 'Dr. Arvind Sharma',
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80',
    specialty: 'Cardiologist',
    qualifications: 'MBBS, MD (Medicine), DM (Cardiology) - AIIMS',
    hospital: 'Apollo Hospitals & Heart Center',
    experienceYears: 16,
    rating: 4.9,
    reviewsCount: 342,
    videoFee: 799,
    clinicFee: 1199,
    languages: ['English', 'Hindi'],
    about: 'Senior Consultant Interventional Cardiologist specializing in preventive cardiology, hypertension, lipid management, and echocardiography.',
    availableToday: true,
    nextSlot: '11:30 AM Today',
    slots: ['11:30 AM', '02:00 PM', '04:30 PM', '06:00 PM', '07:15 PM']
  },
  {
    id: 'doc-2',
    name: 'Dr. Priya Venkatesh',
    avatar: 'https://images.unsplash.com/photo-1594824813596-f94d35e1d51c?w=300&auto=format&fit=crop&q=80',
    specialty: 'General Physician / Internal Medicine',
    qualifications: 'MBBS, MD (Internal Medicine) - Christian Medical College',
    hospital: 'Max Super Speciality Hospital',
    experienceYears: 12,
    rating: 4.95,
    reviewsCount: 520,
    videoFee: 499,
    clinicFee: 799,
    languages: ['English', 'Hindi', 'Tamil'],
    about: 'Expert in infectious diseases, chronic disease management, seasonal fevers, respiratory infections, and holistic preventive wellness.',
    availableToday: true,
    nextSlot: '10:45 AM Today',
    slots: ['10:45 AM', '12:15 PM', '03:00 PM', '05:30 PM', '08:00 PM']
  },
  {
    id: 'doc-3',
    name: 'Dr. Rohan Mehra',
    avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300&auto=format&fit=crop&q=80',
    specialty: 'Endocrinologist / Diabetologist',
    qualifications: 'MBBS, MD, DNB (Endocrinology) - PGI Chandigarh',
    hospital: 'Fortis Escorts Care Center',
    experienceYears: 14,
    rating: 4.88,
    reviewsCount: 290,
    videoFee: 699,
    clinicFee: 999,
    languages: ['English', 'Hindi', 'Punjabi'],
    about: 'Specialist in Type 1 & 2 Diabetes reversal protocols, thyroid disorders, metabolic syndrome, and hormonal imbalances.',
    availableToday: true,
    nextSlot: '01:00 PM Today',
    slots: ['01:00 PM', '02:30 PM', '04:00 PM', '06:30 PM']
  },
  {
    id: 'doc-4',
    name: 'Dr. Ananya Roy',
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop&q=80',
    specialty: 'Dermatologist & Trichologist',
    qualifications: 'MBBS, MD (Dermatology, Venereology & Leprosy)',
    hospital: 'Skin & Aesthetics Wellness Clinic',
    experienceYears: 9,
    rating: 4.85,
    reviewsCount: 410,
    videoFee: 599,
    clinicFee: 899,
    languages: ['English', 'Hindi', 'Bengali'],
    about: 'Expertise in clinical dermatology, acute allergies, fungal/bacterial skin conditions, acne management, and hair loss treatments.',
    availableToday: true,
    nextSlot: '03:15 PM Today',
    slots: ['12:00 PM', '03:15 PM', '05:00 PM', '07:00 PM']
  },
  {
    id: 'doc-5',
    name: 'Dr. Siddharth Kapoor',
    avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&auto=format&fit=crop&q=80',
    specialty: 'Pulmonologist & Chest Specialist',
    qualifications: 'MBBS, DTCD, DNB (Respiratory Diseases)',
    hospital: 'Medanta The Medicity',
    experienceYears: 18,
    rating: 4.92,
    reviewsCount: 380,
    videoFee: 749,
    clinicFee: 1100,
    languages: ['English', 'Hindi'],
    about: 'Specialized in bronchial asthma, allergic bronchitis, COPD, pneumonia, post-viral cough syndromes, and sleep apnea.',
    availableToday: false,
    nextSlot: '10:00 AM Tomorrow',
    slots: ['10:00 AM', '11:45 AM', '02:30 PM', '04:15 PM']
  },
  {
    id: 'doc-6',
    name: 'Dr. Shalini Deshmukh',
    avatar: 'https://images.unsplash.com/photo-1594824813596-f94d35e1d51c?w=300&auto=format&fit=crop&q=80',
    specialty: 'Pediatrician / Child Specialist',
    qualifications: 'MBBS, MD (Pediatrics), Fellowship in Neonatology',
    hospital: 'Rainbow Children’s Hospital',
    experienceYears: 11,
    rating: 4.96,
    reviewsCount: 615,
    videoFee: 549,
    clinicFee: 850,
    languages: ['English', 'Hindi', 'Marathi'],
    about: 'Compassionate pediatric care for infant nutrition, developmental milestones, childhood vaccinations, and pediatric viral infections.',
    availableToday: true,
    nextSlot: '11:00 AM Today',
    slots: ['11:00 AM', '01:30 PM', '03:45 PM', '05:15 PM']
  }
];

// In-memory Appointments store
let appointments = [
  {
    id: 'APT-10928',
    doctorId: 'doc-2',
    doctorName: 'Dr. Priya Venkatesh',
    doctorSpecialty: 'General Physician / Internal Medicine',
    doctorAvatar: 'https://images.unsplash.com/photo-1594824813596-f94d35e1d51c?w=300&auto=format&fit=crop&q=80',
    patientName: 'Demo Patient',
    patientAge: 24,
    consultationType: 'online', // 'online' | 'offline'
    date: new Date().toISOString().split('T')[0],
    timeSlot: '02:00 PM',
    status: 'Confirmed', // 'Confirmed' | 'Completed' | 'In Progress'
    fee: 499,
    roomId: 'MED-ROOM-9428',
    symptoms: 'Fever and throat irritation for 2 days',
    createdAt: new Date().toISOString()
  }
];

export function getDoctors(specialty = null, type = null) {
  let list = [...DOCTORS];
  if (specialty && specialty !== 'All') {
    list = list.filter(d => d.specialty.toLowerCase().includes(specialty.toLowerCase()));
  }
  return list;
}

export function getDoctorById(id) {
  return DOCTORS.find(d => d.id === id);
}

export function bookAppointment(data) {
  const doctor = getDoctorById(data.doctorId);
  if (!doctor) {
    throw new Error('Doctor not found');
  }

  const roomId = data.consultationType === 'online' 
    ? `ROOM-${Math.floor(100000 + Math.random() * 900000)}` 
    : null;

  const newAppointment = {
    id: `APT-${Math.floor(10000 + Math.random() * 90000)}`,
    doctorId: doctor.id,
    doctorName: doctor.name,
    doctorSpecialty: doctor.specialty,
    doctorAvatar: doctor.avatar,
    hospital: doctor.hospital,
    patientName: data.patientName || 'Anonymous Patient',
    patientAge: data.patientAge || 25,
    patientPhone: data.patientPhone || '+91 98765 43210',
    consultationType: data.consultationType || 'online',
    date: data.date || new Date().toISOString().split('T')[0],
    timeSlot: data.timeSlot || '11:30 AM',
    status: 'Confirmed',
    fee: data.consultationType === 'online' ? doctor.videoFee : doctor.clinicFee,
    roomId,
    symptoms: data.symptoms || 'General Consultation',
    prescription: null,
    createdAt: new Date().toISOString()
  };

  appointments.unshift(newAppointment);
  return newAppointment;
}

export function getAppointments() {
  return appointments;
}

export function completeConsultation(appointmentId, prescriptionData = {}) {
  const apt = appointments.find(a => a.id === appointmentId);
  if (apt) {
    apt.status = 'Completed';
    apt.prescription = {
      issuedAt: new Date().toISOString(),
      diagnosis: prescriptionData.diagnosis || apt.symptoms,
      medicines: prescriptionData.medicines || ['Paracetamol 650mg - 1 tab SOS', 'Vitamin C 500mg - 1 tab daily'],
      advice: prescriptionData.advice || 'Drink plenty of warm water, adequate rest, follow up after 3 days if symptoms persist.',
      doctorSignature: apt.doctorName
    };
    return apt;
  }
  return null;
}
