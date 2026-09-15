'use client';

import React, { useState } from 'react';
import {
  User,
  Heart,
  Pill,
  Activity,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Stethoscope,
  Clock
} from 'lucide-react';
import DoctorAISummary from './DoctorAISummary';

interface DoctorActivePatientPanelProps {
  patient: {
    id?: string;
    name?: string;
    age?: number;
    gender?: string;
    bloodGroup?: string;
    room?: string;
    condition?: string;
  };
  onOpenFullChart?: () => void;
}

export default function DoctorActivePatientPanel({
  patient,
  onOpenFullChart
}: DoctorActivePatientPanelProps) {
  const [clinicalData, setClinicalData] = useState<any>(null);

  const effectivePatientId = patient?.id || 'PAT-001';

  React.useEffect(() => {
    let isMounted = true;
    async function fetchDossier() {
      try {
        const res = await fetch(`/api/patients/${effectivePatientId}`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted) setClinicalData(data);
        }
      } catch (err) {
        // fallback
      }
    }
    if (effectivePatientId) fetchDossier();
    return () => { isMounted = false; };
  }, [effectivePatientId]);

  const patientName = patient?.name || 'John Doe';
  const patientAge = patient?.age || 54;
  const patientGender = patient?.gender || 'Male';
  const bloodGroup = patient?.bloodGroup || 'O+';
  const room = patient?.room || 'Room 204';

  const rawConditions = clinicalData?.conditions && clinicalData.conditions.length > 0
    ? clinicalData.conditions.slice(0, 3).map((c: any) => ({
        name: c.description,
        icd: c.code || 'ICD-10',
        status: c.active !== false ? 'Active' : 'Resolved',
        severity: 'amber'
      }))
    : [
        { name: 'Essential (primary) hypertension', icd: 'I10', status: 'Active', severity: 'amber' },
        { name: 'Type 2 diabetes mellitus', icd: 'E11.9', status: 'Controlled', severity: 'emerald' },
        { name: 'Hyperlipidemia', icd: 'E78.5', status: 'Monitoring', severity: 'sky' },
      ];

  const rawMedications = clinicalData?.medications && clinicalData.medications.length > 0
    ? clinicalData.medications.slice(0, 3).map((m: any) => ({
        name: m.description,
        dose: 'Oral dose',
        freq: 'Active Rx',
        note: m.reason || 'Maintenance'
      }))
    : [
        { name: 'Lisinopril', dose: '10 mg Oral Tablet', freq: '1x Daily', note: 'Hypertension' },
        { name: 'Metformin HCl', dose: '500 mg Tablet', freq: '2x Daily with meals', note: 'Glycemic control' },
        { name: 'Atorvastatin', dose: '20 mg Oral Tablet', freq: 'Nightly', note: 'Lipid balance' },
      ];

  const rawAllergies = clinicalData?.allergies || [];
  const rawDevices = clinicalData?.devices || [];
  const rawCarePlans = clinicalData?.carePlans || [];

  const recentLabs = [
    { label: 'Blood Pressure', value: '128/84', unit: 'mmHg', status: 'Target range', normal: true },
    { label: 'HbA1c', value: '6.4', unit: '%', status: 'Controlled', normal: true },
    { label: 'Total Cholesterol', value: '194', unit: 'mg/dL', status: 'Normal', normal: true },
    { label: 'Serum Creatinine', value: '0.9', unit: 'mg/dL', status: 'Normal', normal: true },
  ];

  return (
    <div className="space-y-4">
      {/* 1. Patient Quick Demographics Banner */}
      <div className="p-3.5 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center font-bold text-white text-sm shadow-xs">
              {patientName[0]}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm text-white">{patientName}</span>
                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-white/20 text-emerald-300">
                  {room}
                </span>
              </div>
              <p className="text-[10px] text-slate-300">
                {patientAge}y · {patientGender} · Blood: <strong className="text-white">{bloodGroup}</strong>
              </p>
            </div>
          </div>
          {onOpenFullChart && (
            <button
              onClick={onOpenFullChart}
              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>Chart</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Allergies & Devices Safety Flags Banner */}
      {(rawAllergies.length > 0 || rawDevices.length > 0) && (
        <div className="p-3 rounded-xl bg-gradient-to-r from-rose-50 via-amber-50 to-cyan-50 border border-rose-200/80 space-y-1.5 text-xs">
          {rawAllergies.length > 0 && (
            <div className="flex items-center gap-2 text-rose-800 font-bold text-[11px]">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span>Allergy Alert: {rawAllergies.map((a: any) => a.description).join(', ')}</span>
            </div>
          )}
          {rawDevices.length > 0 && (
            <div className="flex items-center gap-2 text-cyan-900 font-bold text-[11px]">
              <Heart className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
              <span>Active Implant: {rawDevices.map((d: any) => d.description).join(', ')}</span>
            </div>
          )}
        </div>
      )}

      {/* 2. Doctor AI Clinical Decision Support (CDS) */}
      <DoctorAISummary
        patientId={patient?.id || 'PAT-001'}
        patientName={patientName}
      />

      {/* 3. Active Clinical Conditions */}
      <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-rose-500" /> Active Conditions
          </span>
          <span className="text-[10px] text-slate-400 font-mono">ICD-10</span>
        </div>
        <div className="space-y-1.5">
          {rawConditions.map((c: any, i: number) => (
            <div key={i} className="flex items-center justify-between text-xs p-1.5 rounded-lg bg-slate-50/70 border border-slate-100">
              <div>
                <span className="font-semibold text-slate-800 text-[11px] block">{c.name}</span>
                <span className="text-[9px] font-mono text-slate-400">{c.icd}</span>
              </div>
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                c.severity === 'emerald' ? 'bg-emerald-100 text-emerald-800' :
                c.severity === 'amber' ? 'bg-amber-100 text-amber-800' : 'bg-sky-100 text-sky-800'
              }`}>
                {c.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Active Medications */}
      <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <Pill className="w-3.5 h-3.5 text-amber-500" /> Active Medications
          </span>
          <span className="text-[10px] text-emerald-600 font-semibold">{rawMedications.length} Active</span>
        </div>
        <div className="space-y-1.5">
          {rawMedications.map((m: any, i: number) => (
            <div key={i} className="p-1.5 rounded-lg bg-slate-50/70 border border-slate-100 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">{m.name}</span>
                <span className="text-[9px] font-mono text-slate-500">{m.dose}</span>
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 mt-0.5">
                <span>{m.freq}</span>
                <span className="italic">{m.note}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Key Labs & Observations */}
      <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-teal-600" /> Key Labs & Vitals
          </span>
          <span className="text-[10px] text-slate-400">Sep 5 Results</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {recentLabs.map((l, i) => (
            <div key={i} className="p-2 rounded-lg bg-slate-50/80 border border-slate-100">
              <span className="text-[10px] text-slate-400 block truncate">{l.label}</span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-sm font-extrabold text-slate-900">{l.value}</span>
                <span className="text-[9px] text-slate-400">{l.unit}</span>
              </div>
              <span className="text-[9px] font-semibold text-emerald-600 block mt-0.5">{l.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
