'use client';

import React from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Clock,
  FileText,
  FlaskConical,
  Sparkles,
  MessageSquare,
  Stethoscope,
  Pill
} from 'lucide-react';

interface DoctorSidebarProps {
  activeSection: string;
  onSelectSection: (section: string) => void;
}

export default function DoctorSidebar({ activeSection, onSelectSection }: DoctorSidebarProps) {
  const navItems = [
    { id: 'dashboard', label: 'My Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'patients', label: 'My Patients', icon: <Users className="w-4 h-4" />, href: '/patients' },
    { id: 'appointments', label: "Today's Appointments", icon: <Calendar className="w-4 h-4" />, href: '/appointments' },
    { id: 'timeline', label: 'Clinical Timeline', icon: <Clock className="w-4 h-4" /> },
    { id: 'records', label: 'Medical Records', icon: <FileText className="w-4 h-4" />, href: '/records' },
    { id: 'prescriptions', label: 'Prescriptions', icon: <Pill className="w-4 h-4" /> },
    { id: 'labs', label: 'Lab Reports', icon: <FlaskConical className="w-4 h-4" /> },
    { id: 'doctor_ai', label: 'Doctor AI', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'messages', label: 'Messages', icon: <MessageSquare className="w-4 h-4" />, href: '/chat' },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800 select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 gap-3 border-b border-slate-800/80 bg-slate-950/40">
        <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold shadow-md shadow-emerald-900/30">
          <Stethoscope className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="font-bold text-white tracking-tight flex items-center gap-1.5 text-sm">
            MedFlow <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">Doctor</span>
          </div>
          <p className="text-[11px] text-slate-400">Clinical Workstation</p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Clinical Desk
        </div>
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          const content = (
            <button
              key={item.id}
              onClick={() => onSelectSection(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all text-left ${
                isActive
                  ? 'bg-emerald-600 text-white font-semibold shadow-sm shadow-emerald-900/40'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              <span className={isActive ? 'text-white' : 'text-slate-400'}>{item.icon}</span>
              <span className="flex-1 truncate">{item.label}</span>
              {item.id === 'doctor_ai' && (
                <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-emerald-500/30 text-emerald-200 border border-emerald-400/30">
                  CDS
                </span>
              )}
            </button>
          );

          if (item.href) {
            return (
              <Link key={item.id} href={item.href}>
                <div
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white font-semibold'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                  }`}
                >
                  <span className={isActive ? 'text-white' : 'text-slate-400'}>{item.icon}</span>
                  <span className="flex-1 truncate">{item.label}</span>
                </div>
              </Link>
            );
          }

          return content;
        })}
      </nav>

      {/* Physician On-Duty Footer */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/30 text-xs">
        <div className="flex items-center gap-2 mb-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-[11px] font-semibold text-slate-200">On-Duty: OPD Room 204</span>
        </div>
        <p className="text-[10px] text-slate-400">Clinical Decision Support active</p>
      </div>
    </aside>
  );
}
