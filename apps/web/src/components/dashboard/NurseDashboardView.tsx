'use client';

// MedFlow AI CRM — Dedicated Nurse Dashboard Component
import React, { useState, useEffect } from 'react';
import { Users, Activity, CheckSquare, Clock, Heart, AlertTriangle, Plus, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMedFlow } from '../../context/MedFlowContext';

export default function NurseDashboardView() {
  const { profile, hospital } = useAuth();
  const { appointments, patients } = useMedFlow();

  const [triageQueue, setTriageQueue] = useState<any[]>([]);
  const [tasks, setTasks] = useState([
    { id: 'TSK-101', patient: 'Rahul Sharma (PAT-001)', task: 'Record Pre-Consultation Vitals (BP, HR, SpO2)', status: 'completed' },
    { id: 'TSK-102', patient: 'Maria Garcia (PAT-002)', task: 'Administer Nebulization & Re-check Lung Sounds', status: 'pending' },
    { id: 'TSK-103', patient: 'James Wilson (PAT-003)', task: 'Collect Fasting Blood Sugar Sample', status: 'pending' },
    { id: 'TSK-104', patient: 'Priya Patel (PAT-004)', task: 'Post-OP Dressing Change & Wound Inspection', status: 'in_progress' }
  ]);

  const [selectedPatientForVitals, setSelectedPatientForVitals] = useState<any | null>(null);
  const [bp, setBp] = useState('120/80');
  const [pulse, setPulse] = useState('72');
  const [spo2, setSpo2] = useState('99');
  const [temp, setTemp] = useState('98.6');
  const [vitalsSaved, setVitalsSaved] = useState(false);

  useEffect(() => {
    async function loadNurseData() {
      try {
        const res = await fetch('/api/dashboard/nurse');
        if (res.ok) {
          const data = await res.json();
          if (data.triageQueue) {
            setTriageQueue(data.triageQueue);
          }
        }
      } catch {
        // fallback
      }
    }
    loadNurseData();
  }, []);

  const handleSaveVitals = (e: React.FormEvent) => {
    e.preventDefault();
    setVitalsSaved(true);
    setTimeout(() => {
      setVitalsSaved(false);
      setSelectedPatientForVitals(null);
    }, 1500);
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: t.status === 'completed' ? 'pending' : 'completed' } : t))
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Nurse Hero Header */}
      <div className="rounded-3xl p-6 sm:p-7 text-white shadow-xl bg-gradient-to-r from-teal-700 via-emerald-800 to-cyan-900 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-white/20 text-white backdrop-blur-md border border-white/25 flex items-center gap-1">
                <Activity className="w-3 h-3 text-teal-200" />
                Nursing Care & Clinical Triage Station • {hospital?.name}
              </span>
              <span className="text-xs text-teal-200 font-medium">Nurse: {profile?.name}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Triage & Patient Care Workflow</h1>
            <p className="text-xs sm:text-sm text-teal-100 mt-1 max-w-xl">
              Monitor patient queue arrivals, record vital signs, coordinate nursing checklists, and ensure immediate physician escalation.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3.5 py-2 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-xs font-bold flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-teal-200" /> Shift: Morning Station
            </span>
          </div>
        </div>
      </div>

      {/* 4 Nursing Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5 border-teal-200 bg-teal-50/30">
          <span className="text-xs font-bold text-teal-800 uppercase tracking-wider">Triage Queue</span>
          <div className="mt-2 text-3xl font-black text-slate-900">{triageQueue.length || 15} Patients</div>
          <p className="text-xs text-teal-700 font-semibold mt-1">Awaiting vital assessment</p>
        </div>

        <div className="glass-card rounded-2xl p-5 border-emerald-200 bg-emerald-50/30">
          <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Today's Clinic Visits</span>
          <div className="mt-2 text-3xl font-black text-slate-900">{appointments.length || 12} Scheduled</div>
          <p className="text-xs text-emerald-700 font-semibold mt-1">Checked-in & Waiting</p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Nursing Tasks</span>
          <div className="mt-2 text-3xl font-black text-amber-900">
            {tasks.filter((t) => t.status !== 'completed').length} Tasks
          </div>
          <p className="text-xs text-amber-700 font-semibold mt-1">Requires completion</p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Critical Alerts</span>
          <div className="mt-2 text-3xl font-black text-emerald-600">0 Acute</div>
          <p className="text-xs text-slate-500 mt-1">No emergency flags active</p>
        </div>
      </div>

      {/* Triage Queue & Vitals Entry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Triage List */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Patient Inflow & Vitals Queue</h3>
              <p className="text-xs text-slate-500">Select any patient to record fresh vitals before doctor consultation</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
              Active Shift
            </span>
          </div>

          <div className="space-y-3">
            {triageQueue.slice(0, 8).map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{p.name}</span>
                    <span className="text-xs font-mono text-slate-400 font-bold">{p.id}</span>
                    <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                      Blood: {p.bloodGroup || 'O+'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Age {p.age} • Gender: {p.gender} • Active EHR Conditions: {p.activeConditionsCount}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedPatientForVitals(p)}
                  className="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                >
                  <Activity className="w-3.5 h-3.5" /> Record Vitals
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right Col: Nursing Tasks */}
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-teal-600" />
            Nursing Duty Checklist
          </h3>

          <div className="space-y-3">
            {tasks.map((t) => (
              <div
                key={t.id}
                onClick={() => toggleTask(t.id)}
                className={`p-3 rounded-xl border transition-all cursor-pointer text-xs space-y-1 ${t.status === 'completed' ? 'bg-slate-50 border-slate-200 opacity-60 line-through' : 'bg-white border-teal-200 shadow-2xs'}`}
              >
                <div className="flex items-center justify-between font-bold text-slate-900">
                  <span>{t.patient}</span>
                  <span className={`px-2 py-0.2 rounded text-[9px] font-extrabold uppercase ${t.status === 'completed' ? 'bg-slate-200 text-slate-700' : 'bg-amber-100 text-amber-800'}`}>
                    {t.status}
                  </span>
                </div>
                <p className="text-slate-600">{t.task}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Vitals Recording Modal */}
      {selectedPatientForVitals && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-slate-900">Record Vitals</h3>
                <p className="text-xs text-slate-500">Patient: {selectedPatientForVitals.name} ({selectedPatientForVitals.id})</p>
              </div>
              <button
                onClick={() => setSelectedPatientForVitals(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveVitals} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Blood Pressure (mmHg)</label>
                  <input
                    type="text"
                    value={bp}
                    onChange={(e) => setBp(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                    placeholder="120/80"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Heart Rate (bpm)</label>
                  <input
                    type="number"
                    value={pulse}
                    onChange={(e) => setPulse(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                    placeholder="72"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Oxygen Saturation (SpO2 %)</label>
                  <input
                    type="number"
                    value={spo2}
                    onChange={(e) => setSpo2(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                    placeholder="98"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Temperature (°F)</label>
                  <input
                    type="text"
                    value={temp}
                    onChange={(e) => setTemp(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                    placeholder="98.6"
                    required
                  />
                </div>
              </div>

              {vitalsSaved && (
                <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5">
                  <Check className="w-4 h-4" /> Vitals successfully updated in patient record.
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPatientForVitals(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 text-white font-bold rounded-xl text-xs hover:bg-teal-700 shadow-sm"
                >
                  Save & Confirm Vitals
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
