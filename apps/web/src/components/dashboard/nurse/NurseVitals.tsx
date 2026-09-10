'use client';

import React from 'react';
import { HeartPulse, TrendingUp, AlertTriangle, Clock } from 'lucide-react';

export default function NurseVitals() {
  const vitalsRecords = [
    {
      patient: 'John Doe',
      room: 'Room 204',
      bp: '135/88',
      bpTrend: '120/80 → 128/84 → 135/88',
      hr: '79 bpm',
      hrTrend: '72 → 75 → 79',
      temp: '98.6 °F',
      spo2: '98%',
      respRate: '16 bpm',
      time: '09:32 AM',
      isElevated: true
    },
    {
      patient: 'Sarah Williams',
      room: 'Room 207',
      bp: '122/78',
      bpTrend: '125/80 → 122/78',
      hr: '74 bpm',
      hrTrend: '76 → 74',
      temp: '98.4 °F',
      spo2: '99%',
      respRate: '14 bpm',
      time: '09:15 AM',
      isElevated: false
    },
    {
      patient: 'Michael Brown',
      room: 'Room 210',
      bp: '118/74',
      bpTrend: '116/72 → 118/74',
      hr: '68 bpm',
      hrTrend: '70 → 68',
      temp: '98.2 °F',
      spo2: '97%',
      respRate: '15 bpm',
      time: '08:50 AM',
      isElevated: false
    },
    {
      patient: 'David Smith',
      room: 'Room 202',
      bp: '126/82',
      bpTrend: '128/84 → 126/82',
      hr: '72 bpm',
      hrTrend: '74 → 72',
      temp: '98.7 °F',
      spo2: '99%',
      respRate: '16 bpm',
      time: '08:20 AM',
      isElevated: false
    }
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <HeartPulse className="w-4 h-4 text-teal-600" /> Vitals & Physiologic Monitoring
          </h3>
          <p className="text-xs text-slate-500">Real-time vital signs and longitudinal trend progression</p>
        </div>
        <span className="text-[11px] font-semibold text-slate-500">Station 2B Roster</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase text-[10px]">
              <th className="pb-3 font-semibold">Patient</th>
              <th className="pb-3 font-semibold">Blood Pressure</th>
              <th className="pb-3 font-semibold">BP Trend</th>
              <th className="pb-3 font-semibold">Heart Rate</th>
              <th className="pb-3 font-semibold">SpO₂</th>
              <th className="pb-3 font-semibold">Temp</th>
              <th className="pb-3 font-semibold">Logged</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vitalsRecords.map((v, idx) => (
              <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3 pr-2">
                  <div className="font-bold text-slate-900">{v.patient}</div>
                  <div className="text-[10px] text-slate-400">{v.room}</div>
                </td>
                <td className="py-3 px-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-slate-900">{v.bp}</span>
                    {v.isElevated && (
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-rose-100 text-rose-700">
                        Elevated
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-3 px-2 font-mono text-[11px] text-slate-500">
                  {v.bpTrend}
                </td>
                <td className="py-3 px-2 font-mono text-slate-700">
                  {v.hr}
                </td>
                <td className="py-3 px-2 font-mono font-semibold text-emerald-700">
                  {v.spo2}
                </td>
                <td className="py-3 px-2 font-mono text-slate-600">
                  {v.temp}
                </td>
                <td className="py-3 pl-2 text-slate-400 font-mono text-[10px]">
                  {v.time}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
