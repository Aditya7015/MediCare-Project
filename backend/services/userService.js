// Multi-User Family Profile & Longitudinal Health Vitals Management

export const USER_PROFILES = [
  {
    id: 'user-1',
    name: 'Aarav Sharma',
    relation: 'Self',
    age: 26,
    gender: 'Male',
    bloodGroup: 'O+',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    chronicConditions: ['Seasonal Allergic Rhinitis'],
    allergies: ['Penicillin', 'Dust Mites'],
    emergencyContact: '+91 98765 43210',
    vitalsHistory: [
      { date: 'Nov 18', fastingGlucose: 88, ppGlucose: 118, systolicBP: 118, diastolicBP: 78, heartRate: 72, spo2: 99 },
      { date: 'Nov 19', fastingGlucose: 92, ppGlucose: 122, systolicBP: 120, diastolicBP: 80, heartRate: 74, spo2: 98 },
      { date: 'Nov 20', fastingGlucose: 89, ppGlucose: 115, systolicBP: 117, diastolicBP: 76, heartRate: 71, spo2: 99 },
      { date: 'Nov 21', fastingGlucose: 94, ppGlucose: 126, systolicBP: 122, diastolicBP: 81, heartRate: 75, spo2: 98 },
      { date: 'Nov 22', fastingGlucose: 91, ppGlucose: 119, systolicBP: 119, diastolicBP: 78, heartRate: 70, spo2: 99 },
      { date: 'Nov 23', fastingGlucose: 87, ppGlucose: 116, systolicBP: 116, diastolicBP: 75, heartRate: 72, spo2: 99 },
      { date: 'Nov 24', fastingGlucose: 90, ppGlucose: 120, systolicBP: 118, diastolicBP: 77, heartRate: 73, spo2: 99 }
    ]
  },
  {
    id: 'user-2',
    name: 'Sunita Sharma',
    relation: 'Mother',
    age: 54,
    gender: 'Female',
    bloodGroup: 'B+',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    chronicConditions: ['Type 2 Diabetes Mellitus', 'Dyslipidemia'],
    allergies: ['Sulfa drugs'],
    emergencyContact: '+91 98765 43210',
    vitalsHistory: [
      { date: 'Nov 18', fastingGlucose: 172, ppGlucose: 248, systolicBP: 132, diastolicBP: 84, heartRate: 76, spo2: 98 },
      { date: 'Nov 19', fastingGlucose: 168, ppGlucose: 240, systolicBP: 130, diastolicBP: 83, heartRate: 75, spo2: 98 },
      { date: 'Nov 20', fastingGlucose: 159, ppGlucose: 228, systolicBP: 128, diastolicBP: 82, heartRate: 74, spo2: 97 },
      { date: 'Nov 21', fastingGlucose: 154, ppGlucose: 215, systolicBP: 126, diastolicBP: 81, heartRate: 73, spo2: 98 },
      { date: 'Nov 22', fastingGlucose: 148, ppGlucose: 202, systolicBP: 125, diastolicBP: 80, heartRate: 72, spo2: 98 },
      { date: 'Nov 23', fastingGlucose: 142, ppGlucose: 195, systolicBP: 124, diastolicBP: 79, heartRate: 74, spo2: 99 },
      { date: 'Nov 24', fastingGlucose: 138, ppGlucose: 188, systolicBP: 122, diastolicBP: 78, heartRate: 72, spo2: 98 }
    ]
  },
  {
    id: 'user-3',
    name: 'Ramesh Sharma',
    relation: 'Father',
    age: 58,
    gender: 'Male',
    bloodGroup: 'A+',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    chronicConditions: ['Stage 1 Essential Hypertension', 'Mild Osteoarthritis'],
    allergies: ['NSAIDs / Ibuprofen (causes gastritis)'],
    emergencyContact: '+91 98765 43210',
    vitalsHistory: [
      { date: 'Nov 18', fastingGlucose: 104, ppGlucose: 138, systolicBP: 146, diastolicBP: 94, heartRate: 82, spo2: 97 },
      { date: 'Nov 19', fastingGlucose: 102, ppGlucose: 135, systolicBP: 142, diastolicBP: 92, heartRate: 80, spo2: 97 },
      { date: 'Nov 20', fastingGlucose: 99, ppGlucose: 132, systolicBP: 139, diastolicBP: 89, heartRate: 78, spo2: 98 },
      { date: 'Nov 21', fastingGlucose: 101, ppGlucose: 134, systolicBP: 136, diastolicBP: 87, heartRate: 76, spo2: 98 },
      { date: 'Nov 22', fastingGlucose: 98, ppGlucose: 130, systolicBP: 134, diastolicBP: 85, heartRate: 75, spo2: 98 },
      { date: 'Nov 23', fastingGlucose: 96, ppGlucose: 128, systolicBP: 130, diastolicBP: 83, heartRate: 74, spo2: 99 },
      { date: 'Nov 24', fastingGlucose: 97, ppGlucose: 129, systolicBP: 128, diastolicBP: 82, heartRate: 73, spo2: 98 }
    ]
  },
  {
    id: 'user-4',
    name: 'Ananya Sharma',
    relation: 'Daughter',
    age: 6,
    gender: 'Female',
    bloodGroup: 'O+',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    chronicConditions: ['None'],
    allergies: ['None known'],
    emergencyContact: '+91 98765 43210',
    vitalsHistory: [
      { date: 'Nov 18', fastingGlucose: 82, ppGlucose: 110, systolicBP: 98, diastolicBP: 62, heartRate: 92, spo2: 99 },
      { date: 'Nov 21', fastingGlucose: 84, ppGlucose: 112, systolicBP: 99, diastolicBP: 63, heartRate: 90, spo2: 100 },
      { date: 'Nov 24', fastingGlucose: 83, ppGlucose: 111, systolicBP: 98, diastolicBP: 62, heartRate: 91, spo2: 99 }
    ]
  }
];

export function getUsers() {
  return USER_PROFILES;
}

export function getUserById(id) {
  return USER_PROFILES.find(u => u.id === id) || USER_PROFILES[0];
}

export function addUserProfile(data) {
  const newProfile = {
    id: `user-${Date.now()}`,
    name: data.name || 'Family Member',
    relation: data.relation || 'Dependent',
    age: Number(data.age) || 30,
    gender: data.gender || 'Other',
    bloodGroup: data.bloodGroup || 'O+',
    avatar: data.gender === 'Female' 
      ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      : 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    chronicConditions: data.chronicConditions ? data.chronicConditions.split(',').map(s => s.trim()) : [],
    allergies: data.allergies ? data.allergies.split(',').map(s => s.trim()) : ['None'],
    emergencyContact: data.emergencyContact || '+91 98765 43210',
    vitalsHistory: [
      { 
        date: 'Today', 
        fastingGlucose: Number(data.fastingGlucose) || 95, 
        ppGlucose: Number(data.ppGlucose) || 125, 
        systolicBP: Number(data.systolicBP) || 120, 
        diastolicBP: Number(data.diastolicBP) || 80, 
        heartRate: 75, 
        spo2: 99 
      }
    ]
  };

  USER_PROFILES.push(newProfile);
  return newProfile;
}

export function logVitalReading(userId, vitalData) {
  const user = getUserById(userId);
  if (!user) throw new Error('User profile not found');

  const reading = {
    date: vitalData.date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    fastingGlucose: Number(vitalData.fastingGlucose) || user.vitalsHistory[user.vitalsHistory.length - 1]?.fastingGlucose || 90,
    ppGlucose: Number(vitalData.ppGlucose) || user.vitalsHistory[user.vitalsHistory.length - 1]?.ppGlucose || 120,
    systolicBP: Number(vitalData.systolicBP) || user.vitalsHistory[user.vitalsHistory.length - 1]?.systolicBP || 120,
    diastolicBP: Number(vitalData.diastolicBP) || user.vitalsHistory[user.vitalsHistory.length - 1]?.diastolicBP || 80,
    heartRate: Number(vitalData.heartRate) || 72,
    spo2: Number(vitalData.spo2) || 99
  };

  user.vitalsHistory.push(reading);
  if (user.vitalsHistory.length > 15) {
    user.vitalsHistory.shift();
  }

  return { success: true, user, newReading: reading };
}
