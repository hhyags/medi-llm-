'use client';

import React from 'react';
import { AlertCircle, Clock, AlertTriangle, CheckCircle2, ChevronRight, User, ArrowUpRight } from 'lucide-react';

interface NurseTriageQueueProps {
  onOpenPatient?: (patient: any) => void;
}

export default function NurseTriageQueue({ onOpenPatient }: NurseTriageQueueProps) {
  const kanbanColumns = [
    {
      id: 'high',
      title: 'HIGH URGENCY',
      subtitle: 'Immediate nursing attention',
      count: 2,
      countBadge: 'bg-rose-100 text-rose-800 border-rose-200',
      headerBorder: 'border-t-4 border-t-rose-500',
      cardBorder: 'border-l-4 border-l-rose-500 hover:border-rose-400',
      patients: [
        {
          id: 'PAT-001',
          name: 'John Doe',
          room: 'Room 204',
          age: 54,
          gender: 'Male',
          issue: 'BP overdue (148/96 last check)',
          statusTag: 'Critical Vitals',
          statusClass: 'bg-rose-100 text-rose-800',
          timing: '12m overdue',
          timingClass: 'text-rose-600 font-bold',
          doctor: 'Dr. Sarah Chen'
        },
        {
          id: 'PAT-004',
          name: 'Robert Taylor',
          room: 'Room 201',
          age: 67,
          gender: 'Male',
          issue: 'Post-op SpO2 dropped to 91% on room air',
          statusTag: 'O2 Support Due',
          statusClass: 'bg-rose-100 text-rose-800',
          timing: 'Stat order',
          timingClass: 'text-rose-600 font-bold',
          doctor: 'Dr. Sarah Chen'
        }
      ]
    },
    {
      id: 'medium',
      title: 'MEDIUM PRIORITY',
      subtitle: 'Scheduled medications & rounds',
      count: 2,
      countBadge: 'bg-amber-100 text-amber-800 border-amber-200',
      headerBorder: 'border-t-4 border-t-amber-500',
      cardBorder: 'border-l-4 border-l-amber-500 hover:border-amber-400',
      patients: [
        {
          id: 'PAT-002',
          name: 'Sarah Williams',
          room: 'Room 207',
          age: 42,
          gender: 'Female',
          issue: 'Insulin injection & glucose check protocol',
          statusTag: 'Medication Scheduled',
          statusClass: 'bg-amber-100 text-amber-800',
          timing: 'Due in 15m',
          timingClass: 'text-amber-700 font-semibold',
          doctor: 'Dr. Meera Patel'
        },
        {
          id: 'PAT-005',
          name: 'Elena Rostova',
          room: 'Room 209',
          age: 36,
          gender: 'Female',
          issue: 'IV saline infusion bag replacement (250ml remaining)',
          statusTag: 'IV Line Check',
          statusClass: 'bg-amber-100 text-amber-800',
          timing: 'Due in 25m',
          timingClass: 'text-amber-700 font-semibold',
          doctor: 'Dr. Sarah Chen'
        }
      ]
    },
    {
      id: 'low',
      title: 'ROUTINE / LOW',
      subtitle: 'Observations & discharge ready',
      count: 2,
      countBadge: 'bg-teal-100 text-teal-800 border-teal-200',
      headerBorder: 'border-t-4 border-t-teal-500',
      cardBorder: 'border-l-4 border-l-teal-500 hover:border-teal-400',
      patients: [
        {
          id: 'PAT-003',
          name: 'Michael Brown',
          room: 'Room 210',
          age: 61,
          gender: 'Male',
          issue: 'Routine post-meal vitals & ambulatory assist',
          statusTag: 'Routine Observation',
          statusClass: 'bg-teal-100 text-teal-800',
          timing: 'Due in 45m',
          timingClass: 'text-slate-500',
          doctor: 'Dr. Sarah Chen'
        },
        {
          id: 'PAT-006',
          name: 'David Smith',
          room: 'Room 202',
          age: 48,
          gender: 'Male',
          issue: 'Discharge summary signed; awaiting pharmacy transport',
          statusTag: 'Discharge Ready',
          statusClass: 'bg-emerald-100 text-emerald-800',
          timing: 'Cleared',
          timingClass: 'text-emerald-600 font-semibold',
          doctor: 'Dr. Sarah Chen'
        }
      ]
    }
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-teal-600" /> Triage Priority Kanban Station
          </h3>
          <p className="text-xs text-slate-500">
            Acuity-sorted nurse workflow board · Prioritize immediate interventions and care tasks
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
            2 High Urgency
          </span>
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
            6 Total In-Ward
          </span>
        </div>
      </div>

      {/* 3-Column Urgency Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {kanbanColumns.map((col) => (
          <div
            key={col.id}
            className={`rounded-xl bg-slate-50/70 border border-slate-200/70 ${col.headerBorder} p-3.5 flex flex-col flex-1 min-w-0`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200/60">
              <div>
                <span className="text-xs font-extrabold text-slate-900 tracking-wider">
                  {col.title}
                </span>
                <p className="text-[10px] text-slate-400">{col.subtitle}</p>
              </div>
              <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full border ${col.countBadge}`}>
                {col.count}
              </span>
            </div>

            {/* Column Cards */}
            <div className="space-y-3 flex-1">
              {col.patients.map((p) => (
                <div
                  key={p.id}
                  className={`bg-white rounded-xl p-3 border border-slate-200/90 ${col.cardBorder} shadow-2xs hover:shadow-xs transition-all space-y-2`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-extrabold text-slate-900 block">{p.name}</span>
                      <span className="text-[10px] font-mono font-semibold text-slate-500">{p.room}</span>
                    </div>
                    <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-md ${p.statusClass}`}>
                      {p.statusTag}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                    {p.issue}
                  </p>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[10px]">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span className={p.timingClass}>{p.timing}</span>
                    </div>
                    <button
                      onClick={() => onOpenPatient && onOpenPatient(p)}
                      className="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Open</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
