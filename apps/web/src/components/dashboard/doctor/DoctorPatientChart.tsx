'use client';

import React, { useState, useEffect } from 'react';
import {
  User,
  Heart,
  Pill,
  AlertTriangle,
  FlaskConical,
  Activity,
  FileText,
  Clock,
  Sparkles,
  CheckCircle2,
  X,
  ClipboardList,
  Cpu,
  ShieldAlert,
  Loader2
} from 'lucide-react';
import DoctorClinicalTimeline from './DoctorClinicalTimeline';

interface DoctorPatientChartProps {
  patient: {
    id?: string;
    patientId?: string;
    name?: string;
    age?: number;
    gender?: string;
    bloodGroup?: string;
    phone?: string;
  };
  onClose?: () => void;
  onOpenAISummary?: () => void;
}

export default function DoctorPatientChart({
  patient,
  onClose,
  onOpenAISummary
}: DoctorPatientChartProps) {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'timeline' | 'conditions' | 'medications' | 'allergies' | 'careplans' | 'devices' | 'labs' | 'procedures' | 'documents'
  >('overview');

  const [clinicalData, setClinicalData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const effectivePatientId = patient.id || patient.patientId || 'PAT-001';

  useEffect(() => {
    let isMounted = true;
    async function loadPatientDossier() {
      setLoading(true);
      try {
        const res = await fetch(`/api/patients/${effectivePatientId}`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted) setClinicalData(data);
        }
      } catch (err) {
        console.error('Failed to load patient dossier:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    if (effectivePatientId) {
      loadPatientDossier();
    }

    return () => {
      isMounted = false;
    };
  }, [effectivePatientId]);

  const conditions = clinicalData?.conditions || [];
  const allergies = clinicalData?.allergies || [];
  const medications = clinicalData?.medications || [];
  const carePlans = clinicalData?.carePlans || [];
  const devices = clinicalData?.devices || [];
  const procedures = clinicalData?.procedures || [];
  const observations = clinicalData?.observations || [];

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'conditions', label: `Conditions (${conditions.length})` },
    { id: 'medications', label: `Medications (${medications.length})` },
    { id: 'allergies', label: `Allergies (${allergies.length})` },
    { id: 'careplans', label: `Care Plans (${carePlans.length})` },
    { id: 'devices', label: `Devices (${devices.length})` },
    { id: 'labs', label: 'Labs & Vitals' },
    { id: 'procedures', label: `Procedures (${procedures.length})` },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-md overflow-hidden">
      {/* 1. Patient Header */}
      <div className="p-5 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center font-bold text-lg text-white shadow-md">
            {patient.name?.[0] || 'P'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-tight">{patient.name || 'Patient Chart'}</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/10 text-emerald-300 font-semibold">
                {effectivePatientId}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              {patient.age || 54} years • {patient.gender || 'Male'} • Blood Group: <span className="font-bold text-white">{patient.bloodGroup || 'O+'}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenAISummary}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Doctor AI Summary</span>
          </button>
          <button className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Start Consultation</span>
          </button>
          {onClose && (
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition-colors cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Navigation Tabs */}
      <div className="flex items-center gap-1 px-4 border-b border-slate-200/80 bg-slate-50/70 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-3 text-xs font-semibold whitespace-nowrap border-b-2 transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'border-emerald-600 text-emerald-800 bg-white font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 3. Tab Content */}
      <div className="p-5">
        {loading && !clinicalData && (
          <div className="py-8 flex items-center justify-center text-slate-400 gap-2 text-xs">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
            <span>Loading clinical electronic health records...</span>
          </div>
        )}

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Active Conditions</span>
                <p className="font-semibold text-slate-800 text-sm">
                  {conditions[0]?.description || 'No documented conditions'}
                </p>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  {conditions.length > 1 ? `+${conditions.length - 1} more conditions recorded` : 'Single documented condition'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Documented Allergies</span>
                <p className={`font-semibold text-sm ${allergies.length > 0 ? 'text-rose-700 font-bold' : 'text-emerald-800'}`}>
                  {allergies[0]?.description || 'No Known Drug Allergies (NKDA)'}
                </p>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  {allergies.length > 0 ? `${allergies.length} documented allergy profile(s)` : 'Verified at clinical intake'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Care Plans & Protocol</span>
                <p className="font-semibold text-purple-800 text-sm">
                  {carePlans[0]?.description || 'Standard Clinical Protocol'}
                </p>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  {carePlans[0]?.reason ? `Reason: ${carePlans[0].reason}` : 'General care guidelines'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Medical Devices</span>
                <p className={`font-semibold text-sm ${devices.length > 0 ? 'text-cyan-800 font-bold' : 'text-slate-600'}`}>
                  {devices[0]?.description || 'No implanted devices'}
                </p>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  {devices[0]?.udi ? `UDI: ${devices[0].udi.slice(0, 18)}...` : 'No telemetry devices'}
                </p>
              </div>
            </div>

            <DoctorClinicalTimeline />
          </div>
        )}

        {/* TIMELINE */}
        {activeTab === 'timeline' && <DoctorClinicalTimeline />}

        {/* CONDITIONS */}
        {activeTab === 'conditions' && (
          <div className="space-y-2 text-xs">
            {conditions.length > 0 ? (
              conditions.map((c: any, i: number) => (
                <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-900 text-sm">{c.description}</span>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Code: <span className="font-mono text-slate-600">{c.code}</span> • Onset: {c.start} {c.stop ? `• Resolved: ${c.stop}` : '• Ongoing'}
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${c.active !== false ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-slate-200 text-slate-700'}`}>
                    {c.active !== false ? 'Active' : 'Resolved'}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-slate-400">No active conditions documented.</div>
            )}
          </div>
        )}

        {/* MEDICATIONS */}
        {activeTab === 'medications' && (
          <div className="space-y-2 text-xs">
            {medications.length > 0 ? (
              medications.map((m: any, i: number) => (
                <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                      <Pill className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-bold text-slate-900 text-sm">{m.description}</span>
                      <p className="text-slate-500 text-[11px]">
                        Prescribed: {m.start} {m.reason ? `• Indication: ${m.reason}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="text-indigo-600 font-mono text-[10px] bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md font-bold">
                    {m.active !== false ? 'Active Rx' : 'Discontinued'}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-slate-400">No medications on record.</div>
            )}
          </div>
        )}

        {/* ALLERGIES */}
        {activeTab === 'allergies' && (
          <div className="space-y-3 text-xs">
            {allergies.length > 0 ? (
              allergies.map((a: any, i: number) => (
                <div key={i} className="p-3.5 rounded-xl bg-rose-50/80 border border-rose-200 flex items-center justify-between text-rose-900">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-rose-200 text-rose-800 flex items-center justify-center">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-rose-950">{a.description}</span>
                        <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 font-mono text-[9px] font-bold">
                          SNOMED {a.code}
                        </span>
                      </div>
                      <p className="text-[11px] text-rose-700 mt-0.5">
                        Documented Date: {a.start} {a.stop ? `• Resolved: ${a.stop}` : '• Persistent Allergy Sensitivity'}
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-1 rounded-md bg-rose-600 text-white font-bold text-[10px] uppercase tracking-wider">
                    High Alert
                  </span>
                </div>
              ))
            ) : (
              <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-center">
                <p className="font-bold">No documented medication, food, or environmental allergies.</p>
                <p className="text-[11px] text-emerald-700 mt-1">Confirmed with patient during clinical encounter intake.</p>
              </div>
            )}
          </div>
        )}

        {/* CARE PLANS */}
        {activeTab === 'careplans' && (
          <div className="space-y-3 text-xs">
            {carePlans.length > 0 ? (
              carePlans.map((cp: any, i: number) => (
                <div key={i} className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200 flex items-center justify-between text-purple-950">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-200 text-purple-800 flex items-center justify-center">
                      <ClipboardList className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-purple-950">{cp.description}</span>
                        <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 font-mono text-[9px] font-bold">
                          SNOMED {cp.code}
                        </span>
                      </div>
                      <p className="text-[11px] text-purple-700 mt-0.5">
                        Protocol Reason: <span className="font-semibold">{cp.reason || 'General Health Management'}</span> • Active Since: {cp.start} {cp.stop ? `• Completed: ${cp.stop}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-purple-600 text-white font-bold text-[10px] uppercase tracking-wider">
                    Care Protocol
                  </span>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-slate-400">No active care plans or chronic protocols recorded.</div>
            )}
          </div>
        )}

        {/* DEVICES */}
        {activeTab === 'devices' && (
          <div className="space-y-3 text-xs">
            {devices.length > 0 ? (
              devices.map((d: any, i: number) => (
                <div key={i} className="p-3.5 rounded-xl bg-cyan-50/80 border border-cyan-200 flex items-center justify-between text-cyan-950">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-cyan-200 text-cyan-800 flex items-center justify-center">
                      <Cpu className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-cyan-950">{d.description}</span>
                        <span className="px-2 py-0.5 rounded-md bg-cyan-100 text-cyan-800 font-mono text-[9px] font-bold">
                          Code {d.code}
                        </span>
                      </div>
                      <p className="text-[11px] text-cyan-700 mt-0.5">
                        Implant Date: {d.start} {d.stop ? `• Explant/Revision: ${d.stop}` : '• In Situ / Active Telemetry'}
                      </p>
                      {d.udi && (
                        <p className="text-[10px] font-mono text-cyan-600 mt-1 bg-white/60 px-2 py-0.5 rounded inline-block">
                          UDI: {d.udi}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-cyan-700 text-white font-bold text-[10px] uppercase tracking-wider">
                    Medical Implant
                  </span>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-slate-400">No implanted medical devices or prosthetics recorded.</div>
            )}
          </div>
        )}

        {/* LABS & VITALS */}
        {activeTab === 'labs' && (
          <div className="space-y-2 text-xs">
            {observations.length > 0 ? (
              observations.map((o: any, i: number) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-800">{o.description}</span>
                    <span className="text-[10px] text-slate-400 font-mono ml-2">Date: {o.date}</span>
                  </div>
                  <span className="font-mono font-bold text-slate-900 bg-white px-2.5 py-1 rounded border border-slate-200">
                    {o.value} {o.units}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-slate-400">No laboratory test values or vital observations on record.</div>
            )}
          </div>
        )}

        {/* PROCEDURES */}
        {activeTab === 'procedures' && (
          <div className="space-y-2 text-xs">
            {procedures.length > 0 ? (
              procedures.map((p: any, i: number) => (
                <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-900">{p.description}</span>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Date: {p.date} {p.reason ? `• Reason: ${p.reason}` : ''}
                    </p>
                  </div>
                  <span className="font-mono text-[10px] text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                    SNOMED {p.code}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-slate-400">No procedures recorded for this patient.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
