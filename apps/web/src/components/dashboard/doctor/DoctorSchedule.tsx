'use client';

import React from 'react';
import { Calendar, Clock, MapPin, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { Appointment } from '../../../types/medflow';

interface DoctorScheduleProps {
  appointments?: Appointment[];
  onSelectPatient?: (patientName: string) => void;
}

export default function DoctorSchedule({ appointments = [], onSelectPatient }: DoctorScheduleProps) {
  // Demo schedule matching the exact required clinical timeline
  const scheduleSlots = [
    {
      time: '09:00',
      patientName: 'John Doe',
      reason: 'Follow-up consultation',
      room: 'Room 204',
      status: 'IN CONSULTATION',
      statusClass: 'bg-amber-100 text-amber-800 border-amber-200'
    },
    {
      time: '09:30',
      patientName: 'Sarah Williams',
      reason: 'Diabetes review & HbA1c',
      room: 'Room 207',
      status: 'WAITING',
      statusClass: 'bg-sky-100 text-sky-800 border-sky-200'
    },
    {
      time: '10:00',
      patientName: 'Michael Brown',
      reason: 'Lipid & metabolic lab review',
      room: 'Room 201',
      status: 'UPCOMING',
      statusClass: 'bg-slate-100 text-slate-700 border-slate-200'
    },
    {
      time: '10:30',
      patientName: 'José Eduardo181 Gómez206',
      reason: 'Hypertension evaluation',
      room: 'Room 204',
      status: 'UPCOMING',
      statusClass: 'bg-slate-100 text-slate-700 border-slate-200'
    },
    {
      time: '08:30',
      patientName: 'David Smith',
      reason: 'Pre-op assessment clearance',
      room: 'Room 204',
      status: 'COMPLETED',
      statusClass: 'bg-emerald-100 text-emerald-800 border-emerald-200'
    }
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-600" /> Today's Clinical Schedule
          </h3>
          <p className="text-xs text-slate-500">Timeline of ordered patient consultations</p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
          5 Scheduled
        </span>
      </div>

      {/* Clinical Timeline List */}
      <div className="relative pl-6 space-y-4 before:absolute before:top-3 before:bottom-3 before:left-[11px] before:w-0.5 before:bg-slate-200">
        {scheduleSlots.map((slot, idx) => (
          <div
            key={idx}
            className="relative flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition-all cursor-pointer group"
            onClick={() => onSelectPatient && onSelectPatient(slot.patientName)}
          >
            {/* Timeline bullet dot */}
            <div
              className={`absolute -left-[30px] w-3 h-3 rounded-full border-2 border-white ring-2 ${
                slot.status === 'IN CONSULTATION'
                  ? 'bg-amber-500 ring-amber-200 animate-pulse'
                  : slot.status === 'COMPLETED'
                  ? 'bg-emerald-500 ring-emerald-200'
                  : slot.status === 'WAITING'
                  ? 'bg-sky-500 ring-sky-200'
                  : 'bg-slate-300 ring-slate-100'
              }`}
            ></div>

            <div className="flex items-center gap-4">
              <div className="w-14 text-center font-mono font-bold text-slate-900 text-xs py-1 px-1.5 rounded-lg bg-white border border-slate-200">
                {slot.time}
              </div>
              <div>
                <div className="font-bold text-slate-900 text-xs flex items-center gap-2">
                  {slot.patientName}
                  <span className="text-[10px] font-normal text-slate-500 flex items-center gap-1">
                    <MapPin className="w-2.5 h-2.5 text-slate-400" /> {slot.room}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 font-medium">{slot.reason}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border tracking-wider ${slot.statusClass}`}
              >
                {slot.status}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-emerald-600 transition-colors" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
