import React, { useState } from 'react';
import { 
  Users, 
  X, 
  Plus, 
  Check, 
  ShieldCheck, 
  Heart, 
  AlertTriangle,
  UserPlus
} from 'lucide-react';
import { createFamilyProfile } from '../services/api';

export default function MultiUserManagerModal({ 
  users = [], 
  currentUser, 
  onSelectUser, 
  onUserCreated, 
  onClose 
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUserData, setNewUserData] = useState({
    name: '',
    relation: 'Spouse',
    age: 28,
    gender: 'Female',
    bloodGroup: 'B+',
    chronicConditions: '',
    allergies: 'None',
    emergencyContact: '+91 98765 43210',
    fastingGlucose: 90,
    ppGlucose: 120,
    systolicBP: 118,
    diastolicBP: 78
  });
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newUserData.name.trim()) return;
    setLoading(true);

    try {
      const res = await createFamilyProfile(newUserData);
      if (res.success && res.user) {
        onUserCreated(res.user);
        onSelectUser(res.user);
        setShowAddForm(false);
      }
    } catch (err) {
      alert(err.message || 'Failed to add family member');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-100 animate-fadeIn max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">
                Family Health Profiles (Multi-User)
              </h3>
              <p className="text-xs text-slate-500">
                Manage personal records, diagnoses, and vitals separately for each member.
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-xl"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!showAddForm ? (
          <div className="space-y-4 py-4">
            <div className="space-y-2.5">
              {users.map((u) => {
                const isSelected = currentUser?.id === u.id;
                return (
                  <div
                    key={u.id}
                    onClick={() => {
                      onSelectUser(u);
                      onClose();
                    }}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-emerald-50/80 border-emerald-500 shadow-sm'
                        : 'bg-slate-50/60 border-slate-200/80 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center space-x-3.5">
                      <img
                        src={u.avatar}
                        alt={u.name}
                        className="w-12 h-12 rounded-2xl object-cover border border-slate-200"
                      />
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="text-sm font-bold text-slate-900">{u.name}</h4>
                          <span className="text-[10px] px-2 py-0.2 rounded-full font-bold bg-slate-200 text-slate-700">
                            {u.relation}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {u.age} Y • {u.gender} • Blood Group: <strong className="text-slate-700">{u.bloodGroup}</strong>
                        </p>
                        {u.chronicConditions && u.chronicConditions.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {u.chronicConditions.map((c, i) => (
                              <span key={i} className="text-[9px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-semibold">
                                {c}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      {isSelected ? (
                        <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs shadow-md">
                          <Check className="w-4 h-4" />
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-emerald-700">Switch →</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => setShowAddForm(true)}
              className="w-full py-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-2xl border-2 border-dashed border-emerald-300 text-xs flex items-center justify-center space-x-2 transition-colors mt-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ Add New Family Member</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleCreate} className="space-y-4 py-4">
            <h4 className="text-sm font-bold text-slate-800">New Family Profile</h4>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kavita Sharma"
                  value={newUserData.name}
                  onChange={(e) => setNewUserData({ ...newUserData, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Relationship</label>
                <select
                  value={newUserData.relation}
                  onChange={(e) => setNewUserData({ ...newUserData, relation: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs bg-white font-medium"
                >
                  {['Spouse', 'Mother', 'Father', 'Son', 'Daughter', 'Sibling', 'Grandparent', 'Other'].map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Age (Years)</label>
                <input
                  type="number"
                  required
                  value={newUserData.age}
                  onChange={(e) => setNewUserData({ ...newUserData, age: Number(e.target.value) })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Gender</label>
                <select
                  value={newUserData.gender}
                  onChange={(e) => setNewUserData({ ...newUserData, gender: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs bg-white font-medium"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Blood Group</label>
                <select
                  value={newUserData.bloodGroup}
                  onChange={(e) => setNewUserData({ ...newUserData, bloodGroup: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs bg-white font-medium"
                >
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Known Pre-existing Conditions</label>
              <input
                type="text"
                placeholder="e.g. Asthma, Thyroid, Hypertension (comma separated)"
                value={newUserData.chronicConditions}
                onChange={(e) => setNewUserData({ ...newUserData, chronicConditions: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Known Drug/Food Allergies</label>
              <input
                type="text"
                placeholder="e.g. Sulfa, Peanuts"
                value={newUserData.allergies}
                onChange={(e) => setNewUserData({ ...newUserData, allergies: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md"
              >
                {loading ? 'Creating...' : 'Save Profile'}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
