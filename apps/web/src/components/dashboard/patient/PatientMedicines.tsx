'use client';

import React from 'react';
import { Pill, AlertCircle, CheckCircle2, Clock } from 'lucide-react';

export default function PatientMedicines() {
  const medicines = [
    {
      name: 'Lisinopril',
      dosage: '10 mg Oral Tablet',
      instructions: 'Take 1 tablet every morning with water for your blood pressure.',
      timing: 'Morning (08:00 AM)',
      refills: '3 refills left',
      status: 'Active'
    },
    {
      name: 'Metformin',
      dosage: '500 mg Oral Tablet',
      instructions: 'Take 1 tablet twice a day with meals to manage blood sugar.',
      timing: 'Breakfast & Dinner',
      refills: '2 refills left',
      status: 'Active'
    }
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Pill className="w-4 h-4 text-amber-500" /> Your Current Medicines
          </h3>
          <p className="text-xs text-slate-500">Prescriptions actively managed by your doctor</p>
        </div>
        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
          2 Active
        </span>
      </div>

      <div className="space-y-3">
        {medicines.map((med, idx) => (
          <div key={idx} className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm">{med.name}</span>
                <span className="text-[10px] font-mono px-2 py-0.2 rounded bg-slate-200 text-slate-700">
                  {med.dosage}
                </span>
              </div>
              <span className="text-[10px] font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" /> {med.status}
              </span>
            </div>

            <p className="text-slate-600 font-medium">{med.instructions}</p>

            <div className="flex items-center gap-4 text-[10px] text-slate-400 pt-1">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" /> {med.timing}
              </span>
              <span>•</span>
              <span>{med.refills}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Safety Notice */}
      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p>
          <strong>Important safety tip:</strong> Always take your medicine exactly as directed. Never change your dose or stop taking medicine without speaking with your doctor first.
        </p>
      </div>
    </div>
  );
}
