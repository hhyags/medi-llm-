'use client';

import React from 'react';
import { Building2, AlertCircle } from 'lucide-react';

export default function AdminHospitalCapacity() {
  const departments = [
    { name: 'Emergency Room (ER)', capacity: 82, totalBeds: 40, occupied: 33, status: 'High', color: 'bg-rose-500', barBg: 'bg-rose-100' },
    { name: 'Outpatient Department (OPD)', capacity: 61, totalBeds: 120, occupied: 73, status: 'Normal', color: 'bg-amber-500', barBg: 'bg-amber-100' },
    { name: 'Intensive Care Unit (ICU)', capacity: 72, totalBeds: 25, occupied: 18, status: 'Moderate', color: 'bg-purple-500', barBg: 'bg-purple-100' },
    { name: 'General Inpatient Ward', capacity: 43, totalBeds: 200, occupied: 86, status: 'Optimal', color: 'bg-emerald-500', barBg: 'bg-emerald-100' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Hospital Capacity</h3>
            <p className="text-xs text-slate-500">Real-time department occupancy & bed allocation</p>
          </div>
        </div>
        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
          Total Beds: 385
        </span>
      </div>

      <div className="space-y-4">
        {departments.map((dept, idx) => (
          <div key={idx} className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-800">{dept.name}</span>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                    dept.capacity > 80
                      ? 'bg-rose-100 text-rose-700'
                      : dept.capacity > 65
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {dept.status}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-500">
                  {dept.occupied}/{dept.totalBeds} beds
                </span>
                <span className="text-xs font-bold font-mono text-slate-900 w-10 text-right">
                  {dept.capacity}%
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className={`w-full h-2.5 rounded-full ${dept.barBg} overflow-hidden`}>
              <div
                className={`h-full rounded-full transition-all duration-500 ${dept.color}`}
                style={{ width: `${dept.capacity}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
