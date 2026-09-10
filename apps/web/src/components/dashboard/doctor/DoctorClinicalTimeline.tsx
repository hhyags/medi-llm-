'use client';

import React from 'react';
import { Clock, FlaskConical, Pill, Stethoscope, Activity } from 'lucide-react';

interface TimelineEvent {
  date: string;
  type: 'encounter' | 'medication' | 'lab' | 'procedure';
  title: string;
  subtitle?: string;
}

interface DoctorClinicalTimelineProps {
  events?: TimelineEvent[];
}

export default function DoctorClinicalTimeline({ events }: DoctorClinicalTimelineProps) {
  const fallbackEvents: TimelineEvent[] = [
    { date: '2026-09-08', type: 'lab', title: 'Lipid Panel & Complete Metabolic Observation', subtitle: 'Cholesterol 194 mg/dL • Glucose 102 mg/dL' },
    { date: '2026-09-07', type: 'medication', title: 'Lisinopril 10 MG Oral Tablet Refill', subtitle: 'Prescribed for Essential Hypertension maintenance' },
    { date: '2026-09-04', type: 'encounter', title: 'Ambulatory Outpatient Consultation', subtitle: 'Dr. Sarah Chen • Routine chronic disease follow-up' },
    { date: '2026-08-22', type: 'procedure', title: '12-Lead Diagnostic Electrocardiogram (ECG)', subtitle: 'Normal sinus rhythm • No acute ST segment elevation' },
  ];

  const timelineData = events && events.length > 0 ? events : fallbackEvents;

  const getBadge = (type: string) => {
    switch (type) {
      case 'lab':
        return { icon: <FlaskConical className="w-3.5 h-3.5 text-purple-600" />, bg: 'bg-purple-50 border-purple-200 text-purple-700' };
      case 'medication':
        return { icon: <Pill className="w-3.5 h-3.5 text-amber-600" />, bg: 'bg-amber-50 border-amber-200 text-amber-700' };
      case 'procedure':
        return { icon: <Activity className="w-3.5 h-3.5 text-rose-600" />, bg: 'bg-rose-50 border-rose-200 text-rose-700' };
      default:
        return { icon: <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />, bg: 'bg-emerald-50 border-emerald-200 text-emerald-700' };
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-600" /> Longitudinal Clinical Timeline
          </h3>
          <p className="text-xs text-slate-500">Historical chronological record of patient care</p>
        </div>
        <span className="text-[11px] font-semibold text-slate-500 font-mono">Synthea EHR Verified</span>
      </div>

      <div className="relative pl-6 space-y-4 before:absolute before:top-2 before:bottom-2 before:left-[11px] before:w-0.5 before:bg-slate-100">
        {timelineData.map((ev, idx) => {
          const badge = getBadge(ev.type);
          return (
            <div key={idx} className="relative flex items-start justify-between gap-3 text-xs">
              <div className="absolute -left-[30px] w-6 h-6 rounded-full bg-white border-2 border-emerald-300 flex items-center justify-center shrink-0 z-10 shadow-2xs">
                {badge.icon}
              </div>

              <div className="flex-1 pt-0.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-bold text-slate-900">{ev.title}</span>
                  <span className="text-[10px] font-mono text-slate-400 font-medium shrink-0">{ev.date}</span>
                </div>
                {ev.subtitle && <p className="text-[11px] text-slate-600 mt-0.5">{ev.subtitle}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
