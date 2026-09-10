'use client';

import React from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  Calendar,
  PhoneCall,
  Activity,
  BarChart3,
  Radio,
  Clock,
  ShieldCheck,
  Settings,
  Building2,
  Stethoscope,
  Headphones
} from 'lucide-react';

interface AdminSidebarProps {
  activeSection: string;
  onSelectSection: (section: string) => void;
}

export default function AdminSidebar({ activeSection, onSelectSection }: AdminSidebarProps) {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'patients', label: 'Patients', icon: <Users className="w-4 h-4" />, href: '/patients' },
    { id: 'doctors', label: 'Doctors', icon: <Stethoscope className="w-4 h-4" /> },
    { id: 'nurses', label: 'Nurses', icon: <Headphones className="w-4 h-4" /> },
    { id: 'appointments', label: 'Appointments', icon: <Calendar className="w-4 h-4" />, href: '/appointments' },
    { id: 'operations', label: 'Hospital Operations', icon: <Building2 className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'calling', label: 'AI Calling', icon: <PhoneCall className="w-4 h-4" />, href: '/calling' },
    { id: 'webhooks', label: 'Webhook Monitor', icon: <Radio className="w-4 h-4" /> },
    { id: 'simulation', label: 'Simulation', icon: <Activity className="w-4 h-4" /> },
    { id: 'users', label: 'Users & Roles', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'audit', label: 'Audit Logs', icon: <Clock className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" />, href: '/settings' },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800 select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 gap-3 border-b border-slate-800/80 bg-slate-950/40">
        <div className="w-9 h-9 rounded-xl bg-purple-600 flex items-center justify-center text-white font-bold shadow-md shadow-purple-900/30">
          🏥
        </div>
        <div>
          <div className="font-bold text-white tracking-tight flex items-center gap-1.5 text-sm">
            MedFlow <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-semibold border border-purple-500/30">Admin</span>
          </div>
          <p className="text-[11px] text-slate-400">Hospital Operations Center</p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Operations
        </div>
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          const content = (
            <button
              key={item.id}
              onClick={() => onSelectSection(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all text-left ${
                isActive
                  ? 'bg-purple-600 text-white font-semibold shadow-sm shadow-purple-900/40'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              <span className={isActive ? 'text-white' : 'text-slate-400'}>{item.icon}</span>
              <span className="flex-1 truncate">{item.label}</span>
              {item.id === 'simulation' && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              )}
            </button>
          );

          if (item.href) {
            return (
              <Link key={item.id} href={item.href}>
                <div
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-purple-600 text-white font-semibold'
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

      {/* System Status Footer */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/30 text-xs">
        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
          <span>Simulation Engine</span>
          <span className="text-emerald-400 font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Active
          </span>
        </div>
        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div className="bg-purple-500 h-full w-4/5 rounded-full"></div>
        </div>
        <p className="text-[10px] text-slate-400 mt-2">Hospital Command Center v2.4</p>
      </div>
    </aside>
  );
}
