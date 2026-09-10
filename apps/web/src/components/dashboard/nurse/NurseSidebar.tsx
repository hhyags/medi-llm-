'use client';

import React from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  Activity,
  CheckSquare,
  Calendar,
  Building2,
  ArrowRightLeft,
  Bell,
  HeartPulse
} from 'lucide-react';

interface NurseSidebarProps {
  activeSection: string;
  onSelectSection: (section: string) => void;
}

export default function NurseSidebar({ activeSection, onSelectSection }: NurseSidebarProps) {
  const navItems = [
    { id: 'dashboard', label: 'My Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'triage', label: 'Triage Queue', icon: <Activity className="w-4 h-4" /> },
    { id: 'patients', label: 'Assigned Patients', icon: <Users className="w-4 h-4" />, href: '/patients' },
    { id: 'vitals', label: 'Vitals Workspace', icon: <HeartPulse className="w-4 h-4" /> },
    { id: 'tasks', label: 'Care Tasks', icon: <CheckSquare className="w-4 h-4" /> },
    { id: 'appointments', label: 'Appointments', icon: <Calendar className="w-4 h-4" />, href: '/appointments' },
    { id: 'ward', label: 'Ward Board', icon: <Building2 className="w-4 h-4" /> },
    { id: 'handover', label: 'Patient Handover', icon: <ArrowRightLeft className="w-4 h-4" /> },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800 select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 gap-3 border-b border-slate-800/80 bg-slate-950/40">
        <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white font-bold shadow-md shadow-teal-900/30">
          <HeartPulse className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="font-bold text-white tracking-tight flex items-center gap-1.5 text-sm">
            MedFlow <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-300 font-semibold border border-teal-500/30">Nurse</span>
          </div>
          <p className="text-[11px] text-slate-400">Care Coordination Station</p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Ward Operations
        </div>
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          const content = (
            <button
              key={item.id}
              onClick={() => onSelectSection(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all text-left ${
                isActive
                  ? 'bg-teal-600 text-white font-semibold shadow-sm shadow-teal-900/40'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              <span className={isActive ? 'text-white' : 'text-slate-400'}>{item.icon}</span>
              <span className="flex-1 truncate">{item.label}</span>
              {item.id === 'triage' && (
                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-mono bg-rose-500/30 text-rose-200 border border-rose-400/30">
                  2 Urg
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
                      ? 'bg-teal-600 text-white font-semibold'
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

      {/* Ward Status Footer */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/30 text-xs">
        <div className="flex items-center justify-between text-[11px] mb-1">
          <span className="text-slate-400">Shift Station</span>
          <span className="text-teal-400 font-bold">General Ward 2B</span>
        </div>
        <p className="text-[10px] text-slate-400">7 active patients under nursing care</p>
      </div>
    </aside>
  );
}
