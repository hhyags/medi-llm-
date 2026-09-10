'use client';

import React from 'react';
import { Users, Clock, FileText, ChevronRight } from 'lucide-react';

interface DoctorPatientQueueProps {
  onOpenChart?: (patient: any) => void;
}

export default function DoctorPatientQueue({ onOpenChart }: DoctorPatientQueueProps) {
  const waitingPatients = [
    { id: 'PAT-001', name: 'John Doe', age: 54, gender: 'Male', reason: 'Follow-up consultation', waitTime: '12 min', priority: 'Normal' },
    { id: 'PAT-002', name: 'Sarah Williams', age: 42, gender: 'Female', reason: 'Diabetes review & HbA1c', waitTime: '8 min', priority: 'Medium' },
    { id: 'PAT-003', name: 'Michael Brown', age: 61, gender: 'Male', reason: 'Abnormal BP reading check', waitTime: '4 min', priority: 'High' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-600" /> Waiting Room
          </h3>
          <p className="text-xs text-slate-500">Checked-in patients ready for clinical exam</p>
        </div>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
          3 Waiting
        </span>
      </div>

      <div className="space-y-3">
        {waitingPatients.map((patient) => (
          <div
            key={patient.id}
            className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/70 hover:border-emerald-300 hover:bg-emerald-50/20 transition-all flex items-center justify-between"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900">{patient.name}</span>
                <span className="text-[10px] text-slate-500">
                  {patient.age} yrs • {patient.gender}
                </span>
              </div>
              <div className="text-[11px] text-slate-600 mt-0.5">{patient.reason}</div>
              <div className="text-[10px] text-amber-700 font-medium mt-1 flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-500" /> Waiting: {patient.waitTime}
              </div>
            </div>

            <button
              onClick={() => onOpenChart && onOpenChart(patient)}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Open Chart</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
