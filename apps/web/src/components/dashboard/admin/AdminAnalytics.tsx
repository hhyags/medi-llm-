'use client';

import React from 'react';
import { BarChart3, TrendingUp, Users, Activity } from 'lucide-react';

export default function AdminAnalytics() {
  const hourlyData = [
    { hour: '08:00', count: 12, height: '40%' },
    { hour: '09:00', count: 24, height: '80%' },
    { hour: '10:00', count: 30, height: '100%' },
    { hour: '11:00', count: 26, height: '85%' },
    { hour: '12:00', count: 18, height: '60%' },
    { hour: '13:00', count: 14, height: '45%' },
    { hour: '14:00', count: 22, height: '75%' },
    { hour: '15:00', count: 25, height: '82%' },
    { hour: '16:00', count: 19, height: '62%' },
    { hour: '17:00', count: 11, height: '38%' },
  ];

  const doctorUtilization = [
    { name: 'Dr. Sarah Chen', specialty: 'Cardiology', utilization: 92 },
    { name: 'Dr. Meera Patel', specialty: 'General Medicine', utilization: 88 },
    { name: 'Dr. Michael Roberts', specialty: 'Orthopedics', utilization: 74 },
    { name: 'Dr. Emily Watson', specialty: 'Pediatrics', utilization: 68 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Hourly Appointment Distribution Chart */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-purple-600" /> Patient Volume by Hour
            </h3>
            <p className="text-xs text-slate-500">Peak intake occurred between 10:00 AM – 11:30 AM</p>
          </div>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-700">
            Peak: 30 / hr
          </span>
        </div>

        {/* Bar Chart Visualizer */}
        <div className="flex-1 flex items-end justify-between gap-2 pt-8 pb-2 px-2 min-h-[160px] border-b border-slate-100">
          {hourlyData.map((item, idx) => (
            <div key={idx} className="flex-1 flex flex-col items-center gap-1 group">
              <span className="text-[10px] font-mono text-slate-400 group-hover:text-purple-600 transition-colors">
                {item.count}
              </span>
              <div className="w-full bg-slate-100 rounded-t-lg h-36 flex items-end p-0.5">
                <div
                  className="w-full bg-gradient-to-t from-purple-600 to-indigo-500 rounded-t-md group-hover:from-purple-700 group-hover:to-indigo-600 transition-all duration-300"
                  style={{ height: item.height }}
                ></div>
              </div>
              <span className="text-[10px] font-mono text-slate-500 mt-1">{item.hour}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between pt-3 text-xs text-slate-500">
          <span>Morning Shift: 110 consultations</span>
          <span>Afternoon Shift: 77 consultations</span>
        </div>
      </div>

      {/* Doctor Utilization Breakdown */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-600" /> Clinical Workload
            </h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Avg 80.5%</span>
          </div>
          <p className="text-xs text-slate-500 mb-4">Physician patient roster and chair utilization</p>

          <div className="space-y-3.5">
            {doctorUtilization.map((doc, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-slate-800">{doc.name}</span>
                    <span className="text-[10px] text-slate-400 block">{doc.specialty}</span>
                  </div>
                  <span className="font-mono font-bold text-slate-900">{doc.utilization}%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-600 rounded-full transition-all duration-500"
                    style={{ width: `${doc.utilization}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 mt-4 text-[11px] text-slate-500 flex items-center justify-between">
          <span>Scheduled Hours: 48h</span>
          <span className="text-emerald-600 font-medium">On Track</span>
        </div>
      </div>
    </div>
  );
}
