'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import DoctorSidebar from './DoctorSidebar';
import DoctorSchedule from './DoctorSchedule';
import DoctorPatientQueue from './DoctorPatientQueue';
import DoctorAlerts from './DoctorAlerts';
import DoctorAISummary from './DoctorAISummary';
import DoctorPatientChart from './DoctorPatientChart';
import DoctorClinicalTimeline from './DoctorClinicalTimeline';
import DoctorActivePatientPanel from './DoctorActivePatientPanel';
import PatientsView from '../../patients/PatientsView';
import AICallingView from '../../calling/AICallingView';
import { useAuth } from '../../../context/AuthContext';
import { useMedFlow } from '../../../context/MedFlowContext';
import { Search, Bell, ChevronDown, LogOut, Stethoscope, Calendar, User } from 'lucide-react';
import { DoctorScheduleSkeleton } from '../common/DashboardSkeletons';

export default function DoctorDashboard() {
  const { profile, hospital, logout, switchDemoAccount } = useAuth();
  const { appointments, setIsNotificationDrawerOpen, unreadNotificationCount } = useMedFlow();
  const searchParams = useSearchParams();

  const initialSection = searchParams?.get('section') || 'dashboard';
  const [activeSection, setActiveSection] = useState(initialSection);
  const [loading, setLoading] = useState(true);
  const [searchPatient, setSearchPatient] = useState('');
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);

  useEffect(() => {
    const s = searchParams?.get('section');
    if (s) setActiveSection(s);
  }, [searchParams]);
  const [selectedPatient, setSelectedPatient] = useState<any>({
    id: 'PAT-001',
    name: 'John Doe',
    age: 54,
    gender: 'Male',
    bloodGroup: 'O+'
  });
  const [isChartOpen, setIsChartOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  const handleOpenChart = (patient: any) => {
    setSelectedPatient(patient);
    setIsChartOpen(true);
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-slate-900 text-slate-100">
        <DoctorSidebar activeSection={activeSection} onSelectSection={setActiveSection} />
        <div className="flex-1 p-8 overflow-y-auto">
          <DoctorScheduleSkeleton />
        </div>
      </div>
    );
  }

  const doctorName = profile?.name || 'Dr. Sarah Chen';
  const todayCount = appointments.filter(a => a.status === 'scheduled' || a.status === 'confirmed').length;

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">

      {/* ══════════════════════════════════════════════
          LEFT SIDEBAR — medium-dark clinical
          ══════════════════════════════════════════════ */}
      <DoctorSidebar activeSection={activeSection} onSelectSection={setActiveSection} />

      {/* ══════════════════════════════════════════════
          MAIN CLINICAL WORKSTATION
          ══════════════════════════════════════════════ */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Green clinical accent bar at very top */}
        <div className="h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 shrink-0" />

        {/* ── Clinical Header ── */}
        <header className="h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between shrink-0 z-20">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
                <Stethoscope className="w-4.5 h-4.5 text-emerald-700" />
              </div>
              <div>
                <h1 className="text-sm font-extrabold text-slate-900 tracking-tight">
                  {doctorName}
                </h1>
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span>Cardiology · Room 204</span>
                  <span>·</span>
                  <span className="text-emerald-600 font-semibold flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {todayCount > 0 ? `${todayCount} appointments today` : 'No appointments today'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Patient search */}
            <div className="relative hidden md:block">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search patient name or EHR ID…"
                value={searchPatient}
                onChange={(e) => setSearchPatient(e.target.value)}
                className="w-64 pl-8.5 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            {/* Notifications */}
            <button
              onClick={() => setIsNotificationDrawerOpen(true)}
              className="relative p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            >
              <Bell className="w-4.5 h-4.5" />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
              )}
            </button>

            {/* Role switcher */}
            <div className="relative">
              <button
                onClick={() => setIsRoleMenuOpen(!isRoleMenuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 transition-all text-xs"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-xs shadow-sm">
                  Dr
                </div>
                <div className="hidden sm:block text-left">
                  <span className="font-bold text-emerald-900 block leading-none text-xs">Doctor</span>
                  <span className="text-[10px] text-emerald-600">Switch Role</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-emerald-700" />
              </button>

              {isRoleMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1.5 border-b border-slate-100 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    Switch Workspace Role
                  </div>
                  <button onClick={() => { switchDemoAccount('admin@medflow.local'); setIsRoleMenuOpen(false); }}
                    className="w-full px-3.5 py-2 text-left text-xs text-slate-700 hover:bg-purple-50 hover:text-purple-800 font-medium flex items-center gap-2.5 transition-colors">
                    <span className="w-2 h-2 rounded-full bg-purple-500" /> Admin Command Center
                  </button>
                  <button onClick={() => { switchDemoAccount('nurse@medflow.local'); setIsRoleMenuOpen(false); }}
                    className="w-full px-3.5 py-2 text-left text-xs text-slate-700 hover:bg-teal-50 hover:text-teal-800 font-medium flex items-center gap-2.5 transition-colors">
                    <span className="w-2 h-2 rounded-full bg-teal-500" /> Nurse Station
                  </button>
                  <button onClick={() => { switchDemoAccount('patient@medflow.local'); setIsRoleMenuOpen(false); }}
                    className="w-full px-3.5 py-2 text-left text-xs text-slate-700 hover:bg-sky-50 hover:text-sky-800 font-medium flex items-center gap-2.5 transition-colors">
                    <span className="w-2 h-2 rounded-full bg-sky-500" /> Patient Portal
                  </button>
                  <div className="border-t border-slate-100 my-1" />
                  <button onClick={() => logout()}
                    className="w-full px-3.5 py-2 text-left text-xs text-rose-600 hover:bg-rose-50 font-medium flex items-center gap-2 transition-colors">
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ══════════════════════════════════════════════
            SPLIT-PANE CLINICAL WORKSPACE
            Left (flex-1): Schedule + Queue + Alerts + Timeline
            Right (w-96): Active Patient Context + Doctor AI
            ══════════════════════════════════════════════ */}
        <div className="flex-1 flex overflow-hidden">

          {/* LEFT PANE — schedule-driven clinical flow */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 border-r border-slate-200/60 min-w-0">

            {activeSection === 'patients' && (
              <div className="space-y-5">
                <PatientsView />
              </div>
            )}

            {activeSection === 'calling' && (
              <div className="space-y-5">
                <AICallingView />
              </div>
            )}

            {(activeSection === 'dashboard' || activeSection === 'appointments') && (
              <>
                <DoctorSchedule onSelectPatient={(name) => handleOpenChart({ name })} />
                <DoctorPatientQueue onOpenChart={handleOpenChart} />
                <DoctorAlerts onSelectAlert={(a) => handleOpenChart({ name: a.patient })} />
              </>
            )}

            {(activeSection === 'timeline' || activeSection === 'records') && (
              <div className="space-y-5">
                <DoctorClinicalTimeline />
                <DoctorAlerts onSelectAlert={(a) => handleOpenChart({ name: a.patient })} />
              </div>
            )}

            {activeSection === 'labs' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <h2 className="text-sm font-bold text-slate-900 mb-1">Lab Reports & Diagnostics</h2>
                <p className="text-xs text-slate-500 mb-4">Observation chemistries awaiting physician sign-off</p>
                <DoctorAlerts onSelectAlert={(a) => handleOpenChart({ name: a.patient })} />
              </div>
            )}

            {activeSection === 'prescriptions' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <h2 className="text-sm font-bold text-slate-900 mb-1">Clinical Prescriptions</h2>
                <p className="text-xs text-slate-500 mb-4">Active prescriptions managed by {doctorName}</p>
                <div className="space-y-3 text-xs">
                  {[
                    { med: 'Lisinopril 10 MG Oral Tablet', patient: 'John Doe', note: 'Refills Remaining: 3', badge: 'Active Refill', badgeColor: 'bg-emerald-100 text-emerald-800' },
                    { med: 'Metformin Hydrochloride 500 MG', patient: 'Sarah Williams', note: 'Daily Glycemic Protocol', badge: 'Active Protocol', badgeColor: 'bg-emerald-100 text-emerald-800' },
                    { med: 'Atorvastatin 40 MG Oral Tablet', patient: 'Michael Brown', note: 'Lipid Management', badge: 'Active', badgeColor: 'bg-sky-100 text-sky-800' },
                  ].map((rx, i) => (
                    <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center">
                      <div>
                        <span className="font-bold text-slate-800">{rx.med}</span>
                        <p className="text-slate-500 text-[11px] mt-0.5">Patient: {rx.patient} · {rx.note}</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full font-semibold text-[10px] ${rx.badgeColor}`}>{rx.badge}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSection === 'doctor_ai' && (
              <div className="space-y-5">
                <DoctorAISummary patientId="PAT-001" patientName={selectedPatient?.name || 'John Doe'} />
                <DoctorClinicalTimeline />
              </div>
            )}
          </div>

          {/* RIGHT PANE — active patient context (always visible on desktop) */}
          <div className="w-96 shrink-0 overflow-y-auto bg-white border-l border-slate-200/40 hidden lg:flex flex-col">
            <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/80 shrink-0">
              <div className="flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-emerald-600" />
                <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Active Patient</h2>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                {selectedPatient?.name || 'Select a patient from the schedule'}
              </p>
            </div>

            <div className="flex-1 p-4 space-y-4 overflow-y-auto">
              {isChartOpen && selectedPatient ? (
                <DoctorPatientChart
                  patient={selectedPatient}
                  onClose={() => setIsChartOpen(false)}
                  onOpenAISummary={() => {}}
                />
              ) : (
                <DoctorActivePatientPanel
                  patient={selectedPatient}
                  onOpenFullChart={() => setIsChartOpen(true)}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
