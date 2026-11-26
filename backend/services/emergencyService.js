// Emergency Response, SOS Dispatch & Trauma Center Telemetry Service

// Simulated in-transit active SOS dispatches
const activeEmergencies = new Map();

export const TRAUMA_CENTERS = [
  {
    id: 'trauma-1',
    name: 'Apollo Emergency & Level-1 Trauma Center',
    address: 'Sarita Vihar, Mathura Road, New Delhi',
    distanceKm: 1.8,
    driveEtaMins: 4,
    phone: '011-26925858',
    emergencyHelpline: '1066',
    icuBedsTotal: 30,
    icuBedsAvailable: 6,
    ventilatorBedsAvailable: 4,
    bloodBankStatus: {
      'O+': 'In Stock (18 units)',
      'A+': 'In Stock (12 units)',
      'B+': 'In Stock (22 units)',
      'AB+': 'In Stock (8 units)',
      'O-': 'Critical Low (2 units)'
    },
    traumaCapabilities: ['Cardiac Cath Lab', 'Neuro-trauma ICU', 'Burns Unit', 'CT / MRI Onsite']
  },
  {
    id: 'trauma-2',
    name: 'Max Super Speciality Acute Emergency',
    address: 'Saket Institutional Area, New Delhi',
    distanceKm: 3.4,
    driveEtaMins: 7,
    phone: '011-26515050',
    emergencyHelpline: '105711',
    icuBedsTotal: 25,
    icuBedsAvailable: 8,
    ventilatorBedsAvailable: 5,
    bloodBankStatus: {
      'O+': 'In Stock (25 units)',
      'A+': 'In Stock (14 units)',
      'B+': 'In Stock (19 units)',
      'AB+': 'In Stock (5 units)',
      'O-': 'In Stock (4 units)'
    },
    traumaCapabilities: ['Stroke Rapid Protocol', 'Pediatric ICU', 'Emergency Dialysis']
  },
  {
    id: 'trauma-3',
    name: 'Fortis Escorts Heart & Trauma Institute',
    address: 'Okhla Road, New Delhi',
    distanceKm: 4.6,
    driveEtaMins: 9,
    phone: '011-47135000',
    emergencyHelpline: '105010',
    icuBedsTotal: 40,
    icuBedsAvailable: 3,
    ventilatorBedsAvailable: 2,
    bloodBankStatus: {
      'O+': 'In Stock (15 units)',
      'A+': 'In Stock (10 units)',
      'B+': 'In Stock (11 units)',
      'AB+': 'In Stock (4 units)',
      'O-': 'Alert (1 unit)'
    },
    traumaCapabilities: ['Advanced Cardiac Life Support (ACLS)', 'Emergency Bypass Surgery']
  }
];

export const FIRST_AID_PROTOCOLS = [
  {
    id: 'fa-cpr',
    title: 'Cardiopulmonary Resuscitation (CPR)',
    urgency: 'Immediate Life Threat',
    color: 'red',
    steps: [
      { step: 1, action: 'Check Responsiveness & Breathing', detail: 'Tap patient shoulders firmly and shout "Are you okay?". Look for normal chest rise for 5 seconds.' },
      { step: 2, action: 'Call Emergency (108 / 112)', detail: 'Put phone on speakerphone and request immediate ACLS ambulance and AED.' },
      { step: 3, action: 'Hands Position', detail: 'Place heel of one hand in the center of the chest (lower half of breastbone). Interlock fingers with other hand.' },
      { step: 4, action: 'Push Hard and Fast', detail: 'Compress at least 2 to 2.4 inches deep at a tempo of 100-120 beats per minute (Stayin’ Alive tempo). Allow full chest recoil.' },
      { step: 5, action: 'Continuous Compressions', detail: 'Do not interrupt chest compressions until ambulance paramedics arrive.' }
    ],
    metronomeBpm: 110
  },
  {
    id: 'fa-choking',
    title: 'Severe Airway Obstruction (Heimlich Maneuver)',
    urgency: 'Critical Airway Issue',
    color: 'amber',
    steps: [
      { step: 1, action: 'Verify Choking', detail: 'Ask "Are you choking?". If patient cannot speak, cough, or breathe, act immediately.' },
      { step: 2, action: '5 Back Blows', detail: 'Lean person forward and deliver 5 sharp blows between shoulder blades with the heel of your hand.' },
      { step: 3, action: '5 Abdominal Thrusts', detail: 'Stand behind person, wrap arms around waist. Place thumb side of fist just above navel, grasp with other hand, thrust upward and inward.' },
      { step: 4, action: 'Repeat Until Cleared', detail: 'Alternate 5 back blows and 5 abdominal thrusts until object is expelled.' }
    ]
  },
  {
    id: 'fa-heart-attack',
    title: 'Acute Heart Attack (Myocardial Infarction)',
    urgency: 'Cardiac Emergency',
    color: 'rose',
    steps: [
      { step: 1, action: 'Recognize Signs', detail: 'Crushing chest pressure, pain radiating to left arm/jaw, cold sweats, shortness of breath.' },
      { step: 2, action: 'Resting Position', detail: 'Have person sit down on the floor with knees bent and back supported (W-position).' },
      { step: 3, action: 'Chew Aspirin (If not allergic)', detail: 'If conscious and not allergic, give 1 uncoated Aspirin 300mg to chew slowly.' },
      { step: 4, action: 'Prepare for CPR', detail: 'If patient loses consciousness and stops breathing, initiate chest compressions immediately.' }
    ]
  },
  {
    id: 'fa-bleeding',
    title: 'Severe Arterial Hemorrhage / Bleeding',
    urgency: 'Hemorrhage Control',
    color: 'red',
    steps: [
      { step: 1, action: 'Direct Pressure', detail: 'Apply firm, continuous direct pressure over wound using clean gauze or cloth.' },
      { step: 2, action: 'Elevate Limb', detail: 'If no bone fracture suspected, elevate injured limb above heart level.' },
      { step: 3, action: 'Tourniquet Application', detail: 'For life-threatening extremity bleeding not stopped by direct pressure, apply tourniquet 2-3 inches above wound.' }
    ]
  }
];

export function triggerEmergencySOS({
  userLocation = { lat: 28.5355, lng: 77.2410, address: 'South Extension II, Ring Road, New Delhi' },
  emergencyType = 'Critical Medical Emergency',
  patientDetails = { name: 'Emergency Patient', age: 28, gender: 'Unknown' },
  notes = 'Dispatched from MediCare SOS Portal'
}) {
  const sosId = `SOS-${Math.floor(100000 + Math.random() * 900000)}`;

  // Waypoints for real-time simulated movement from 2.5km away towards user
  const initialDistanceKm = 2.4;
  const initialEtaMinutes = 6;

  const ambulanceUnit = {
    vehicleNumber: 'DL-01-AMB-4092',
    category: 'Advanced Cardiac Life Support (ACLS) Ambulance',
    equipment: ['Oxygen Ventilator', 'Biphasic Defibrillator', 'Vital Monitor', 'Trauma Pack'],
    paramedicName: 'Paramedic Rajesh Kumar (EMT-P)',
    paramedicPhone: '+91 98765 10808',
    driverName: 'Mohan Singh',
    assignedHospital: TRAUMA_CENTERS[0].name,
    hospitalPhone: TRAUMA_CENTERS[0].phone
  };

  const emergencyRecord = {
    sosId,
    status: 'DISPATCHED_EN_ROUTE',
    emergencyType,
    patientDetails,
    userLocation,
    ambulance: ambulanceUnit,
    distanceKm: initialDistanceKm,
    etaMinutes: initialEtaMinutes,
    createdAt: new Date().toISOString(),
    routeProgressPercent: 12,
    nearestHospital: TRAUMA_CENTERS[0]
  };

  activeEmergencies.set(sosId, emergencyRecord);
  return emergencyRecord;
}

export function getEmergencyStatus(sosId) {
  const record = activeEmergencies.get(sosId);
  if (!record) {
    return null;
  }

  // Simulate progress over time
  const elapsedSeconds = (Date.now() - new Date(record.createdAt).getTime()) / 1000;
  
  // Progress reaches 100% in 120 seconds for demo visualization
  const progressRatio = Math.min(1, Math.max(0.12, elapsedSeconds / 120));
  record.routeProgressPercent = Math.round(progressRatio * 100);
  record.distanceKm = Math.max(0.1, +(2.4 * (1 - progressRatio)).toFixed(2));
  record.etaMinutes = Math.max(1, Math.round(6 * (1 - progressRatio)));

  if (record.routeProgressPercent >= 95) {
    record.status = 'ARRIVED_AT_SCENE';
  } else if (record.routeProgressPercent >= 60) {
    record.status = 'APPROACHING_LOCATION';
  } else {
    record.status = 'DISPATCHED_EN_ROUTE';
  }

  return record;
}
