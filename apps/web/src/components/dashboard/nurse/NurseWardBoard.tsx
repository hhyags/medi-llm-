'use client';

import React from 'react';
import { Building2, User, Bed, CheckCircle2 } from 'lucide-react';

export default function NurseWardBoard() {
  const rooms = [
    { room: 'Room 201', bed: 'Bed A', patient: 'Michael Brown', status: 'occupied', acuity: 'Low', doctor: 'Dr. Sarah Chen' },
    { room: 'Room 202', bed: 'Bed A', patient: 'David Smith', status: 'discharge_ready', acuity: 'Discharge', doctor: 'Dr. Sarah Chen' },
    { room: 'Room 204', bed: 'Bed A', patient: 'John Doe', status: 'occupied', acuity: 'High', doctor: 'Dr. Sarah Chen' },
    { room: 'Room 205', bed: 'Bed A', patient: null, status: 'available', acuity: 'Clean', doctor: null },
    { room: 'Room 207', bed: 'Bed A', patient: 'Sarah Williams', status: 'occupied', acuity: 'Medium', doctor: 'Dr. Meera Patel' },
    { room: 'Room 208', bed: 'Bed A', patient: null, status: 'available', acuity: 'Clean', doctor: null },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-teal-600" /> Ward Board (Station 2B)
          </h3>
          <p className="text-xs text-slate-500">Live bed allocation, patient acuity, and room occupancy</p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
          4 Occupied • 2 Available
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {rooms.map((r, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-xl border text-xs flex flex-col justify-between min-h-[110px] transition-all ${
              r.status === 'available'
                ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900'
                : r.status === 'discharge_ready'
                ? 'bg-sky-50/50 border-sky-200 text-sky-900'
                : 'bg-slate-50/70 border-slate-200 text-slate-800'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs">{r.room}</span>
                <Bed className="w-3.5 h-3.5 opacity-60" />
              </div>
              <span className="text-[10px] font-mono text-slate-400 block">{r.bed}</span>

              {r.patient ? (
                <div className="mt-2">
                  <div className="font-bold text-slate-900 truncate">{r.patient}</div>
                  <span className="text-[9px] text-slate-500 truncate block">{r.doctor}</span>
                </div>
              ) : (
                <div className="mt-3 text-[11px] font-semibold text-emerald-700">
                  Ready for Admission
                </div>
              )}
            </div>

            <div className="mt-2 pt-1.5 border-t border-slate-200/50 flex items-center justify-between">
              <span
                className={`text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded ${
                  r.acuity === 'High'
                    ? 'bg-rose-100 text-rose-700'
                    : r.acuity === 'Medium'
                    ? 'bg-amber-100 text-amber-700'
                    : r.acuity === 'Discharge'
                    ? 'bg-sky-100 text-sky-700'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {r.acuity}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
