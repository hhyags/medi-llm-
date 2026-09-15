'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import NurseSidebar from './NurseSidebar';
import NurseTriageQueue from './NurseTriageQueue';
import NurseTasks from './NurseTasks';
import NurseVitals from './NurseVitals';
import NurseWardBoard from './NurseWardBoard';
import NursePatientView from './NursePatientView';
import PatientsView from '../../patients/PatientsView';
import { useAuth } from '../../../context/AuthContext';
import { useMedFlow } from '../../../context/MedFlowContext';
import { Search, Bell, HeartPulse, ChevronDown, LogOut, Activity } from 'lucide-react';
import { NurseQueueSkeleton } from '../common/DashboardSkeletons';

export default function NurseDashboard() {
  const { profile, hospital, logout, switchDemoAccount } = useAuth();
  const { setIsNotificationDrawerOpen, unreadNotificationCount } = useMedFlow();
  const searchParams = useSearchParams();

  const initialSection = searchParams?.get('section') || 'dashboard';
  const [activeSection, setActiveSection] = useState(initialSection);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);

  useEffect(() => {
    const s = searchParams?.get('section');
    if (s) setActiveSection(s);
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen bg-slate-950 text-slate-100">
        <NurseSidebar activeSection={activeSection} onSelectSection={setActiveSection} />
        <div className="flex-1 p-8 overflow-y-auto">
          <NurseQueueSkeleton />
        </div>
      </div>
    );
  }

  const nurseName = profile?.name || 'Nurse Emily Davis';

  return (
    <div className="flex h-screen bg-slate-100/70 font-sans text-slate-900 overflow-hidden">
      {/* 1. Nurse Dedicated Left Sidebar */}
      <NurseSidebar activeSection={activeSection} onSelectSection={setActiveSection} />

      {/* 2. Main Care Coordination Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Contextual Nursing Header */}
        <header className="h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between shrink-0 shadow-2xs z-10">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                Good morning, {nurseName}
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 font-bold border border-teal-200">
                  Station 2B • General Ward
                </span>
              </h1>
              <p className="text-xs text-slate-400">
                Tuesday, September 8 • <span className="text-teal-700 font-semibold">4 pending care tasks</span>
              </p>
            </div>
          </div>

          {/* Contextual Actions */}
          <div className="flex items-center gap-3">
            {/* Search Patient */}
            <div className="relative hidden md:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search bed, patient, vitals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 pl-9 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
              />
            </div>

            {/* Notifications */}
            <button
              onClick={() => setIsNotificationDrawerOpen(true)}
              className="relative p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-teal-500 ring-2 ring-white"></span>
              )}
            </button>

            {/* Demo Role Switcher */}
            <div className="relative">
              <button
                onClick={() => setIsRoleMenuOpen(!isRoleMenuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200/80 transition-all text-left text-xs"
              >
                <div className="w-7 h-7 rounded-lg bg-teal-600 flex items-center justify-center text-white font-bold text-xs shadow-xs">
                  N
                </div>
                <div className="hidden sm:block">
                  <span className="font-bold text-teal-950 block leading-none">Nurse</span>
                  <span className="text-[10px] text-teal-600">Switch Role</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-teal-700 ml-1" />
              </button>

              {isRoleMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-2 border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Switch Workspace Role
                  </div>
                  <button
                    onClick={() => {
                      switchDemoAccount('admin@medflow.local');
                      setIsRoleMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs text-slate-700 hover:bg-purple-50 hover:text-purple-800 font-medium flex items-center gap-2.5 transition-colors"
                  >
                    <span className="w-2 h-2 rounded-full bg-purple-500"></span> Admin Center
                  </button>
                  <button
                    onClick={() => {
                      switchDemoAccount('doctor@medflow.local');
                      setIsRoleMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 font-medium flex items-center gap-2.5 transition-colors"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Doctor Workstation
                  </button>
                  <button
                    onClick={() => {
                      switchDemoAccount('patient@medflow.local');
                      setIsRoleMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs text-slate-700 hover:bg-amber-50 hover:text-amber-800 font-medium flex items-center gap-2.5 transition-colors"
                  >
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span> Patient Portal
                  </button>
                  <div className="border-t border-slate-100 my-1"></div>
                  <button
                    onClick={() => logout()}
                    className="w-full px-3.5 py-2 text-left text-xs text-rose-600 hover:bg-rose-50 font-medium flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Nursing Workstation Content */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeSection === 'dashboard' && (
            <>
              {/* Optional Focused Patient View */}
              {selectedPatient && (
                <NursePatientView
                  patient={selectedPatient}
                  onClose={() => setSelectedPatient(null)}
                />
              )}

              {/* 1. Triage Priority Kanban Board (Full Width 3 Columns) */}
              <NurseTriageQueue onOpenPatient={(p) => setSelectedPatient(p)} />

              {/* 2. Nursing Tasks & Vitals Observation Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <NurseTasks />
                <NurseVitals />
              </div>

              {/* 3. Ward Bed Assignment Board */}
              <NurseWardBoard />
            </>
          )}

          {activeSection === 'patients' && (
            <div className="space-y-6">
              <PatientsView />
            </div>
          )}

          {activeSection === 'triage' && (
            <div className="space-y-6">
              <NurseTriageQueue onOpenPatient={(p) => setSelectedPatient(p)} />
              {selectedPatient && (
                <NursePatientView
                  patient={selectedPatient}
                  onClose={() => setSelectedPatient(null)}
                />
              )}
            </div>
          )}

          {activeSection === 'vitals' && (
            <div className="space-y-6">
              <NurseVitals />
              <NurseTasks />
            </div>
          )}

          {activeSection === 'tasks' && (
            <div className="space-y-6">
              <NurseTasks />
            </div>
          )}

          {activeSection === 'ward' && (
            <div className="space-y-6">
              <NurseWardBoard />
              <NurseTriageQueue onOpenPatient={(p) => setSelectedPatient(p)} />
            </div>
          )}

          {activeSection === 'handover' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h2 className="text-sm font-bold text-slate-900 mb-1">Shift Handover Summary</h2>
              <p className="text-xs text-slate-500 mb-4">Patient status transfer notes for oncoming nursing shift</p>
              <div className="p-4 rounded-xl bg-teal-50/50 border border-teal-200 text-xs text-slate-700 space-y-2">
                <p><strong>Station:</strong> General Ward 2B (Bed A1–A6)</p>
                <p><strong>Watch Items:</strong> John Doe in Room 204 had elevated BP (135/88) at 09:32 AM. Due for re-check.</p>
                <p><strong>Discharge Pending:</strong> David Smith in Room 202 cleared by Dr. Chen; awaiting pharmacy dispatch.</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
