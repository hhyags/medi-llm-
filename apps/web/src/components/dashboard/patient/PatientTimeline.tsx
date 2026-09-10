'use client';

import React from 'react';
import { Heart, Stethoscope, FileText, Pill, Clock } from 'lucide-react';

export default function PatientTimeline() {
  const journey = [
    {
      date: 'Sep 5',
      title: 'Doctor Visit with Dr. Sarah Chen',
      desc: 'Blood pressure checked (128/84). Doctor recommended continuing current daily walks.',
      icon: <Stethoscope className="w-4 h-4 text-sky-600" />,
      tag: 'Checkup'
    },
    {
      date: 'Sep 3',
      title: 'Lab Report Available',
      desc: 'Routine blood sugar and cholesterol test results are ready to view.',
      icon: <FileText className="w-4 h-4 text-emerald-600" />,
      tag: 'Test Results'
    },
    {
      date: 'Aug 29',
      title: 'Prescription Refilled',
      desc: 'Lisinopril (10mg) refilled for 90 days at hospital pharmacy.',
      icon: <Pill className="w-4 h-4 text-amber-600" />,
      tag: 'Medicine'
    },
    {
      date: 'Aug 20',
      title: 'Routine Health Review',
      desc: 'Discussed diet plan and hydration goals with clinic care team.',
      icon: <Heart className="w-4 h-4 text-rose-500" />,
      tag: 'Wellness'
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-500" /> Your Health Journey
          </h3>
          <p className="text-xs text-slate-500">A simple timeline of your clinic visits and care milestones</p>
        </div>
        <span className="text-[11px] font-semibold text-sky-600">Up to Date</span>
      </div>

      <div className="relative pl-6 space-y-4 before:absolute before:top-2 before:bottom-2 before:left-[11px] before:w-0.5 before:bg-slate-100">
        {journey.map((item, idx) => (
          <div key={idx} className="relative flex items-start gap-3.5 text-xs">
            <div className="absolute -left-[30px] w-6 h-6 rounded-full bg-white border-2 border-sky-300 flex items-center justify-center shrink-0 z-10 shadow-2xs">
              {item.icon}
            </div>

            <div className="flex-1 pt-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-bold text-slate-900">{item.title}</span>
                <span className="text-[10px] font-semibold text-slate-400 font-mono">{item.date}</span>
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
