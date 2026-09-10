'use client';

import React from 'react';
import { Calendar, Pill, FileText, HeartPulse } from 'lucide-react';

interface PatientHealthSnapshotProps {
  recentVisitDate?: string;
  medicinesCount?: number;
  upcomingDate?: string;
  reportsCount?: number;
}

export default function PatientHealthSnapshot({
  recentVisitDate = 'Sep 5',
  medicinesCount = 3,
  upcomingDate = 'Sep 10',
  reportsCount = 4
}: PatientHealthSnapshotProps) {
  const snapshots = [
    {
      title: 'Recent Visit',
      value: recentVisitDate,
      desc: 'Routine consultation',
      icon: <HeartPulse className="w-5 h-5 text-sky-600" />,
      bg: 'bg-sky-50',
      border: 'border-sky-100'
    },
    {
      title: 'Current Medicines',
      value: `${medicinesCount}`,
      desc: 'Active prescriptions',
      icon: <Pill className="w-5 h-5 text-amber-600" />,
      bg: 'bg-amber-50',
      border: 'border-amber-100'
    },
    {
      title: 'Upcoming Visit',
      value: upcomingDate,
      desc: '10:30 AM with Dr. Chen',
      icon: <Calendar className="w-5 h-5 text-indigo-600" />,
      bg: 'bg-indigo-50',
      border: 'border-indigo-100'
    },
    {
      title: 'Lab Reports',
      value: `${reportsCount}`,
      desc: 'Latest: Lipid Panel',
      icon: <FileText className="w-5 h-5 text-emerald-600" />,
      bg: 'bg-emerald-50',
      border: 'border-emerald-100'
    }
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {snapshots.map((item, idx) => (
        <div
          key={idx}
          className={`p-4 rounded-2xl bg-white border ${item.border} shadow-2xs hover:shadow-xs transition-shadow`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-slate-500">{item.title}</span>
            <div className={`w-8 h-8 rounded-xl ${item.bg} flex items-center justify-center`}>
              {item.icon}
            </div>
          </div>
          <div className="text-xl font-extrabold text-slate-900 tracking-tight">{item.value}</div>
          <div className="text-[10px] text-slate-400 mt-0.5 truncate">{item.desc}</div>
        </div>
      ))}
    </div>
  );
}
