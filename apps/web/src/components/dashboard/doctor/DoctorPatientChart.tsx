'use client';

import React, { useState } from 'react';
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
  X
} from 'lucide-react';
import DoctorClinicalTimeline from './DoctorClinicalTimeline';

interface DoctorPatientChartProps {
  patient: {
    id?: string;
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
  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'conditions' | 'medications' | 'allergies' | 'labs' | 'procedures' | 'documents'>('overview');

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'conditions', label: 'Conditions' },
    { id: 'medications', label: 'Medications' },
    { id: 'allergies', label: 'Allergies' },
    { id: 'labs', label: 'Labs & Vitals' },
    { id: 'procedures', label: 'Procedures' },
    { id: 'documents', label: 'Documents' },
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
              <h2 className="text-base font-bold text-white tracking-tight">{patient.name || 'John Doe'}</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/10 text-emerald-300 font-semibold">
                Patient Chart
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
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition-colors">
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
            className={`px-3 py-3 text-xs font-semibold whitespace-nowrap border-b-2 transition-all ${
              activeTab === tab.id
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 3. Tab Content */}
      <div className="p-5">
        {activeTab === 'overview' && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Active Conditions</span>
                <p className="font-semibold text-slate-800 text-sm">Essential Hypertension</p>
                <p className="text-slate-500 text-[11px] mt-0.5">Type 2 Diabetes Mellitus without complications</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Primary Medication</span>
                <p className="font-semibold text-slate-800 text-sm">Lisinopril 10 MG Oral Tablet</p>
                <p className="text-slate-500 text-[11px] mt-0.5">Metformin Hydrochloride 500 MG twice daily</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Allergy Sensitivities</span>
                <p className="font-semibold text-emerald-800 text-sm">No Known Drug Allergies (NKDA)</p>
                <p className="text-slate-500 text-[11px] mt-0.5">Verified at last outpatient intake</p>
              </div>
            </div>

            <DoctorClinicalTimeline />
          </div>
        )}

        {activeTab === 'timeline' && <DoctorClinicalTimeline />}

        {activeTab === 'conditions' && (
          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between">
              <div>
                <span className="font-bold text-slate-900">Essential Hypertension (ICD-10 I10)</span>
                <p className="text-slate-500 text-[11px]">Diagnosed 2024-03-12 • Clinical Status: Active</p>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold text-[10px] h-fit">
                Active
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between">
              <div>
                <span className="font-bold text-slate-900">Type 2 Diabetes Mellitus (ICD-10 E11)</span>
                <p className="text-slate-500 text-[11px]">Diagnosed 2025-01-18 • Clinical Status: Active</p>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold text-[10px] h-fit">
                Active
              </span>
            </div>
          </div>
        )}

        {activeTab === 'medications' && (
          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between">
              <div>
                <span className="font-bold text-slate-900">Lisinopril 10 MG Oral Tablet</span>
                <p className="text-slate-500 text-[11px]">1 tablet once daily in the morning for blood pressure</p>
              </div>
              <span className="text-slate-400 font-mono text-[10px]">Refill: Active</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between">
              <div>
                <span className="font-bold text-slate-900">Metformin 500 MG Oral Tablet</span>
                <p className="text-slate-500 text-[11px]">1 tablet twice daily with meals</p>
              </div>
              <span className="text-slate-400 font-mono text-[10px]">Refill: Active</span>
            </div>
          </div>
        )}

        {activeTab === 'labs' && (
          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between">
              <span className="font-semibold text-slate-800">Blood Pressure (Systolic/Diastolic)</span>
              <span className="font-mono font-bold text-slate-900">128/84 mmHg</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between">
              <span className="font-semibold text-slate-800">Hemoglobin A1c (HbA1c)</span>
              <span className="font-mono font-bold text-slate-900">6.4 %</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between">
              <span className="font-semibold text-slate-800">Total Cholesterol</span>
              <span className="font-mono font-bold text-slate-900">194 mg/dL</span>
            </div>
          </div>
        )}

        {activeTab === 'allergies' && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
            <p className="font-bold">No documented medication, food, or environmental allergies.</p>
            <p className="text-[11px] text-emerald-700 mt-1">Confirmed with patient during clinical encounter intake.</p>
          </div>
        )}

        {(activeTab === 'procedures' || activeTab === 'documents') && (
          <div className="py-8 text-center text-slate-400 text-xs">
            No additional documentation recorded for this outpatient episode.
          </div>
        )}
      </div>
    </div>
  );
}
