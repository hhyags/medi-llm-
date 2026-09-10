'use client';

import React from 'react';
import { AlertTriangle, AlertCircle, Info, ArrowRight } from 'lucide-react';

interface DoctorAlertsProps {
  onSelectAlert?: (alert: any) => void;
}

export default function DoctorAlerts({ onSelectAlert }: DoctorAlertsProps) {
  const alerts = [
    {
      id: 'ALT-01',
      type: 'critical',
      title: 'Abnormal BP recorded (148/96 mmHg)',
      patient: 'John Doe',
      time: 'Recorded 09:32 AM',
      icon: <AlertTriangle className="w-4 h-4 text-rose-600" />,
      bg: 'bg-rose-50 border-rose-200/80 text-rose-900',
      badge: 'Urgent Vitals'
    },
    {
      id: 'ALT-02',
      type: 'warning',
      title: 'Comprehensive Metabolic Panel ready',
      patient: 'Sarah Williams',
      time: 'Pathology Lab • 15 min ago',
      icon: <AlertCircle className="w-4 h-4 text-amber-600" />,
      bg: 'bg-amber-50 border-amber-200/80 text-amber-900',
      badge: 'Lab Ready'
    },
    {
      id: 'ALT-03',
      type: 'info',
      title: 'Antihypertensive medication review due',
      patient: 'Michael Brown',
      time: 'Pharmacy • 6 months since titrating',
      icon: <Info className="w-4 h-4 text-sky-600" />,
      bg: 'bg-sky-50 border-sky-200/80 text-sky-900',
      badge: 'Med Review'
    }
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" /> Clinical Alerts
          </h3>
          <p className="text-xs text-slate-500">Automated diagnostic & medication safety notifications</p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700">
          3 Action Items
        </span>
      </div>

      <div className="space-y-3">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            onClick={() => onSelectAlert && onSelectAlert(alert)}
            className={`p-3.5 rounded-xl border ${alert.bg} flex items-start justify-between gap-3 cursor-pointer hover:shadow-xs transition-all`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5">{alert.icon}</div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold">{alert.title}</span>
                  <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-white/80 border border-current">
                    {alert.badge}
                  </span>
                </div>
                <div className="text-[11px] font-medium text-slate-700 mt-0.5">
                  Patient: <span className="font-bold text-slate-900">{alert.patient}</span>
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">{alert.time}</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 mt-1 shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
