'use client';

import React from 'react';
import { User, Stethoscope, HeartPulse, CheckSquare, Pill, AlertTriangle, X } from 'lucide-react';

interface NursePatientViewProps {
  patient: {
    name?: string;
    room?: string;
    doctor?: string;
    age?: number;
    gender?: string;
  };
  onClose?: () => void;
}

export default function NursePatientView({ patient, onClose }: NursePatientViewProps) {
  return (
    <div className="bg-white rounded-2xl border border-teal-200/80 p-5 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center font-bold text-white text-sm">
            {patient.name?.[0] || 'N'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 text-sm">{patient.name || 'John Doe'}</h3>
              <span className="text-[10px] font-semibold px-2 py-0.2 rounded bg-teal-100 text-teal-800">
                {patient.room || 'Room 204'}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Assigned Physician: <span className="font-semibold text-slate-700">{patient.doctor || 'Dr. Sarah Chen'}</span>
            </p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Grid of Nursing Essentials */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        {/* Latest Vitals */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <HeartPulse className="w-4 h-4 text-teal-600" />
            <span>Latest Vitals</span>
          </div>
          <p className="text-slate-600">BP: <strong className="text-slate-900">135/88 mmHg</strong> (Elevated)</p>
          <p className="text-slate-600">Heart Rate: <strong className="text-slate-900">79 bpm</strong></p>
          <p className="text-slate-600">SpO₂: <strong className="text-emerald-700 font-bold">98%</strong></p>
        </div>

        {/* Scheduled Medications */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <Pill className="w-4 h-4 text-amber-600" />
            <span>Medication Administration</span>
          </div>
          <p className="text-slate-600">• Lisinopril 10mg (Oral) — 09:00 AM</p>
          <p className="text-slate-600">• Metformin 500mg (Oral) — 12:30 PM</p>
          <span className="text-[10px] text-teal-700 font-semibold block pt-1">Nurse verification completed</span>
        </div>

        {/* Nursing Care Notes */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <CheckSquare className="w-4 h-4 text-teal-600" />
            <span>Nursing Orders</span>
          </div>
          <p className="text-slate-600">Repeat manual blood pressure in 30 minutes.</p>
          <p className="text-slate-600">Encourage hydration. Call light within reach.</p>
          <span className="text-[10px] text-slate-400 font-mono block pt-1">Logged by RN Emily Davis</span>
        </div>
      </div>
    </div>
  );
}
