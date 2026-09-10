'use client';

import React from 'react';
import Link from 'next/link';
import {
  Home,
  Calendar,
  Heart,
  Pill,
  FileText,
  FolderLock,
  Sparkles,
  MessageSquare,
  User,
  ShieldCheck
} from 'lucide-react';

interface PatientSidebarProps {
  activeSection: string;
  onSelectSection: (section: string) => void;
}

export default function PatientSidebar({ activeSection, onSelectSection }: PatientSidebarProps) {
  const navItems = [
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { id: 'appointments', label: 'My Appointments', icon: <Calendar className="w-4 h-4" />, href: '/appointments' },
    { id: 'health', label: 'My Health', icon: <Heart className="w-4 h-4" /> },
    { id: 'medicines', label: 'Medicines', icon: <Pill className="w-4 h-4" /> },
    { id: 'reports', label: 'Reports', icon: <FileText className="w-4 h-4" /> },
    { id: 'documents', label: 'Documents', icon: <FolderLock className="w-4 h-4" /> },
    { id: 'patient_ai', label: 'Patient AI', icon: <Sparkles className="w-4 h-4 text-sky-400" /> },
    { id: 'messages', label: 'Messages', icon: <MessageSquare className="w-4 h-4" />, href: '/chat' },
    { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
  ];

  return (
    <aside className="w-64 bg-white text-slate-700 flex flex-col shrink-0 border-r border-slate-200/80 select-none shadow-xs">
      {/* Patient Brand Header */}
      <div className="h-16 flex items-center px-6 gap-3 border-b border-slate-100 bg-sky-50/40">
        <div className="w-9 h-9 rounded-2xl bg-rose-500 flex items-center justify-center text-white font-bold shadow-md shadow-rose-200">
          ♥
        </div>
        <div>
          <div className="font-extrabold text-slate-900 tracking-tight text-sm flex items-center gap-1.5">
            MedFlow <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-rose-100 text-rose-700">Health</span>
          </div>
          <p className="text-[11px] text-slate-400">Personal Health Hub</p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          My Care
        </div>
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          const content = (
            <button
              key={item.id}
              onClick={() => onSelectSection(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all text-left ${
                isActive
                  ? 'bg-sky-500 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <span className={isActive ? 'text-white' : 'text-slate-500'}>{item.icon}</span>
              <span className="flex-1 truncate">{item.label}</span>
              {item.id === 'patient_ai' && (
                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-sky-100 text-sky-700">
                  AI Guide
                </span>
              )}
            </button>
          );

          if (item.href) {
            return (
              <Link key={item.id} href={item.href}>
                <div
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-sky-500 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`}
                >
                  <span className={isActive ? 'text-white' : 'text-slate-500'}>{item.icon}</span>
                  <span className="flex-1 truncate">{item.label}</span>
                </div>
              </Link>
            );
          }

          return content;
        })}
      </nav>

      {/* Patient Support Footer */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50 text-xs">
        <div className="flex items-center gap-2 text-slate-600 font-semibold mb-1">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Private & Encrypted</span>
        </div>
        <p className="text-[10px] text-slate-400">Your health data is protected and confidential.</p>
      </div>
    </aside>
  );
}
