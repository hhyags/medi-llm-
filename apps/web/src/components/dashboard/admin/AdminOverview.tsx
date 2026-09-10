'use client';

import React from 'react';
import { Calendar, Users, Stethoscope, Headphones, ArrowUpRight, TrendingUp } from 'lucide-react';

interface AdminOverviewProps {
  metrics?: {
    todayAppointmentsCount?: number;
    activeEncountersCount?: number;
    doctorsCount?: number;
    nursesCount?: number;
    hospitalUtilizationRate?: string;
  };
}

export default function AdminOverview({ metrics }: AdminOverviewProps) {
  const kpis = [
    {
      title: "Today's Appointments",
      value: metrics?.todayAppointmentsCount ?? 128,
      change: '+14% vs yesterday',
      trend: 'up',
      icon: <Calendar className="w-5 h-5 text-purple-600" />,
      bg: 'bg-purple-50',
      border: 'border-purple-200/60'
    },
    {
      title: 'Patients in Care',
      value: metrics?.activeEncountersCount ?? 64,
      change: 'Normal census level',
      trend: 'neutral',
      icon: <Users className="w-5 h-5 text-sky-600" />,
      bg: 'bg-sky-50',
      border: 'border-sky-200/60'
    },
    {
      title: 'Available Doctors',
      value: metrics?.doctorsCount ?? 18,
      change: '8 shifts staffed',
      trend: 'up',
      icon: <Stethoscope className="w-5 h-5 text-emerald-600" />,
      bg: 'bg-emerald-50',
      border: 'border-emerald-200/60'
    },
    {
      title: 'Nurses On Duty',
      value: metrics?.nursesCount ?? 31,
      change: '100% station coverage',
      trend: 'up',
      icon: <Headphones className="w-5 h-5 text-teal-600" />,
      bg: 'bg-teal-50',
      border: 'border-teal-200/60'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {kpis.map((kpi, idx) => (
        <div
          key={idx}
          className={`p-5 rounded-2xl bg-white border ${kpi.border} shadow-xs hover:shadow-md transition-shadow relative overflow-hidden`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{kpi.title}</span>
            <div className={`w-10 h-10 rounded-xl ${kpi.bg} flex items-center justify-center`}>
              {kpi.icon}
            </div>
          </div>
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight">{kpi.value}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            <span>{kpi.change}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
