'use client';

import React, { useState } from 'react';
import { Calendar, Filter, Clock, CheckCircle2, XCircle, AlertTriangle, User } from 'lucide-react';
import { Appointment } from '../../../types/medflow';

interface AdminAppointmentOperationsProps {
  appointments?: Appointment[];
}

export default function AdminAppointmentOperations({ appointments = [] }: AdminAppointmentOperationsProps) {
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'waiting' | 'in_consultation' | 'completed' | 'cancelled' | 'no_show'>('all');

  // Filter tabs with counts
  const statuses = [
    { id: 'all', label: 'All Operations', count: appointments.length },
    { id: 'upcoming', label: 'Upcoming', count: appointments.filter((a) => a.status === 'scheduled').length },
    { id: 'waiting', label: 'Waiting Room', count: 3 },
    { id: 'in_consultation', label: 'In Consultation', count: 2 },
    { id: 'completed', label: 'Completed', count: appointments.filter((a) => a.status === 'completed' || a.status === 'confirmed').length },
    { id: 'cancelled', label: 'Cancelled', count: appointments.filter((a) => a.status === 'cancelled').length },
    { id: 'no_show', label: 'No Show', count: 0 },
  ];

  const filteredAppointments = appointments.filter((a) => {
    if (filter === 'all') return true;
    if (filter === 'upcoming') return a.status === 'scheduled';
    if (filter === 'completed') return a.status === 'completed' || a.status === 'confirmed';
    if (filter === 'cancelled') return a.status === 'cancelled';
    if (filter === 'no_show') return false;
    return true;
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-purple-600" /> Appointment Operations
          </h3>
          <p className="text-xs text-slate-500">Live outpatient scheduling & consult progression</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-4 scrollbar-none">
        {statuses.map((s) => (
          <button
            key={s.id}
            onClick={() => setFilter(s.id as any)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              filter === s.id
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            <span>{s.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                filter === s.id ? 'bg-purple-700 text-purple-100' : 'bg-slate-200 text-slate-600'
              }`}
            >
              {s.count}
            </span>
          </button>
        ))}
      </div>

      {/* Operations Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase text-[10px]">
              <th className="pb-3 font-semibold">Patient</th>
              <th className="pb-3 font-semibold">Assigned Doctor</th>
              <th className="pb-3 font-semibold">Time Slot</th>
              <th className="pb-3 font-semibold">Reason</th>
              <th className="pb-3 font-semibold">Operational Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredAppointments.slice(0, 6).map((apt, idx) => (
              <tr key={apt.id || idx} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3 pr-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-700 text-xs">
                      {apt.patientName?.[0] || 'P'}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-800">{apt.patientName || 'Patient'}</div>
                      <div className="text-[10px] text-slate-400 font-mono">OPD Intake</div>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-2 font-medium text-slate-700">
                  {apt.doctorName || 'Dr. Specialist'}
                </td>
                <td className="py-3 px-2 text-slate-500 font-mono text-[11px]">
                  {apt.time || '10:00 AM'}
                </td>
                <td className="py-3 px-2 text-slate-600 truncate max-w-[150px]">
                  {apt.reason || 'General Consultation'}
                </td>
                <td className="py-3 pl-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                      apt.status === 'confirmed' || apt.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : apt.status === 'scheduled'
                        ? 'bg-sky-100 text-sky-800 border border-sky-200'
                        : apt.status === 'cancelled'
                        ? 'bg-rose-100 text-rose-800 border border-rose-200'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {apt.status === 'confirmed' && <CheckCircle2 className="w-2.5 h-2.5" />}
                    {apt.status === 'scheduled' && <Clock className="w-2.5 h-2.5" />}
                    {apt.status === 'cancelled' && <XCircle className="w-2.5 h-2.5" />}
                    <span className="capitalize">{apt.status}</span>
                  </span>
                </td>
              </tr>
            ))}
            {filteredAppointments.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400">
                  No appointments found for this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
