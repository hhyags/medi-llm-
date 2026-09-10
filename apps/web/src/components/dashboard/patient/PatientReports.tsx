'use client';

import React from 'react';
import { FileText, CheckCircle2, Download, ArrowRight } from 'lucide-react';

export default function PatientReports() {
  const reports = [
    {
      title: 'Complete Metabolic & Lipid Panel',
      date: 'September 3, 2026',
      doctor: 'Dr. Sarah Chen',
      result: 'Total Cholesterol 194 mg/dL • In healthy range',
      status: 'Normal',
      badgeClass: 'bg-emerald-100 text-emerald-800'
    },
    {
      title: 'Hemoglobin A1c (Blood Sugar Check)',
      date: 'August 14, 2026',
      doctor: 'Dr. Meera Patel',
      result: 'HbA1c 6.4% • Well managed diabetes range',
      status: 'Controlled',
      badgeClass: 'bg-emerald-100 text-emerald-800'
    },
    {
      title: 'Routine Urine Analysis',
      date: 'July 22, 2026',
      doctor: 'Dr. Sarah Chen',
      result: 'No signs of infection or protein leakage',
      status: 'Normal',
      badgeClass: 'bg-emerald-100 text-emerald-800'
    }
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-600" /> Recent Lab Reports
          </h3>
          <p className="text-xs text-slate-500">Diagnostic results simplified for you to understand</p>
        </div>
        <span className="text-[11px] font-semibold text-slate-500">3 Reports Available</span>
      </div>

      <div className="space-y-3">
        {reports.map((r, idx) => (
          <div key={idx} className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 text-xs flex items-center justify-between hover:bg-slate-100/60 transition-colors">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">{r.title}</span>
                <span className={`text-[9px] font-extrabold px-2 py-0.2 rounded-full ${r.badgeClass}`}>
                  {r.status}
                </span>
              </div>
              <p className="text-slate-600 text-[11px] mt-0.5">{r.result}</p>
              <div className="text-[10px] text-slate-400 mt-1 font-mono">
                Ordered by {r.doctor} • {r.date}
              </div>
            </div>

            <button className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs flex items-center gap-1.5 shadow-2xs transition-colors shrink-0">
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">View PDF</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
