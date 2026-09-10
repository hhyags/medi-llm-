'use client';

import React from 'react';
import { Activity, Clock, CheckCircle2, FlaskConical, Stethoscope, UserCheck } from 'lucide-react';

interface ActivityItem {
  id?: string;
  time: string;
  type: string;
  summary: string;
  department?: string;
}

interface AdminActivityFeedProps {
  events?: ActivityItem[];
  compact?: boolean;
}

export default function AdminActivityFeed({ events = [], compact = false }: AdminActivityFeedProps) {
  const fallbackEvents: ActivityItem[] = [
    { time: '09:42', type: 'PATIENT_ARRIVAL', summary: 'Patient checked in at OPD triage', department: 'Emergency' },
    { time: '09:41', type: 'DOCTOR_REVIEW', summary: 'Dr. Sharma completed follow-up consultation', department: 'Cardiology' },
    { time: '09:39', type: 'LAB_RESULT', summary: 'Complete Metabolic Panel result received', department: 'Pathology' },
    { time: '09:36', type: 'STAFF_ASSIGNMENT', summary: 'Patient assigned to Nurse Priya (Station 2)', department: 'General Ward' },
    { time: '09:34', type: 'APPOINTMENT_CONFIRMED', summary: 'AI confirmed outbound appointment with patient', department: 'AI Calling' },
  ];

  const displayEvents = events.length > 0 ? events : fallbackEvents;

  const getIcon = (type: string) => {
    if (type.includes('ARRIVAL')) return <UserCheck className="w-3.5 h-3.5 text-sky-600" />;
    if (type.includes('DOCTOR') || type.includes('REVIEW')) return <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />;
    if (type.includes('LAB')) return <FlaskConical className="w-3.5 h-3.5 text-purple-600" />;
    return <Clock className="w-3.5 h-3.5 text-slate-500" />;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-purple-50 text-purple-600">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Live Hospital Activity</h3>
            <p className="text-xs text-slate-500">Real-time operational event stream</p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Streaming
        </span>
      </div>

      <div className="relative pl-4 space-y-4 before:absolute before:top-2 before:bottom-2 before:left-[21px] before:w-0.5 before:bg-slate-100">
        {displayEvents.slice(0, 6).map((item, idx) => (
          <div key={item.id || idx} className="relative flex items-start gap-3 text-xs">
            <div className="w-6 h-6 rounded-full bg-white border-2 border-purple-200 flex items-center justify-center shrink-0 z-10 shadow-xs">
              {getIcon(item.type)}
            </div>
            <div className="flex-1 pt-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold text-slate-800">{item.summary}</span>
                <span className="text-[10px] font-mono text-slate-400 shrink-0">{item.time}</span>
              </div>
              {item.department && (
                <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
                  Dept: {item.department}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
