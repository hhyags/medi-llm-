'use client';

import React, { useState, useEffect } from 'react';
import PatientAppointmentCard from './PatientAppointmentCard';
import PatientHealthSnapshot from './PatientHealthSnapshot';
import PatientTimeline from './PatientTimeline';
import PatientMedicines from './PatientMedicines';
import PatientReports from './PatientReports';
import PatientAISummary from './PatientAISummary';
import { useAuth } from '../../../context/AuthContext';
import { useMedFlow } from '../../../context/MedFlowContext';
import {
  Home, Calendar, Heart, Pill, FileText, Sparkles,
  Bell, Plus, ChevronDown, LogOut, Menu, X, Activity
} from 'lucide-react';
import { PatientHealthSkeleton } from '../common/DashboardSkeletons';

const NAV_ITEMS = [
  { id: 'home',         label: 'Home',         icon: Home },
  { id: 'appointments', label: 'Appointments',  icon: Calendar },
  { id: 'health',       label: 'My Health',     icon: Heart },
  { id: 'medicines',    label: 'Medicines',     icon: Pill },
  { id: 'reports',      label: 'Reports',       icon: FileText },
  { id: 'patient_ai',   label: 'Patient AI',    icon: Sparkles },
];

export default function PatientDashboard() {
  const { profile, hospital, logout, switchDemoAccount } = useAuth();
  const { setIsNotificationDrawerOpen, unreadNotificationCount, setIsNewAppointmentOpen } = useMedFlow();

  const [activeSection, setActiveSection] = useState('home');
  const [loading, setLoading] = useState(true);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  const patientName = profile?.name || 'Rahul Sharma';
  const firstName = patientName.split(' ')[0] || 'Rahul';
  const initial = firstName[0]?.toUpperCase() || 'P';

  const navigateTo = (id: string) => {
    setActiveSection(id);
    setIsMobileMenuOpen(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-indigo-50/40 flex flex-col">
        <div className="h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/60 shadow-sm" />
        <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-8">
          <PatientHealthSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-indigo-50/40 font-sans text-slate-900 flex flex-col">

      {/* ══════════════════════════════════════════════
          TOP NAVIGATION — minimal, clean, not enterprise
          ══════════════════════════════════════════════ */}
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/50 sticky top-0 z-40 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          {/* Main nav row */}
          <div className="h-16 flex items-center justify-between gap-4">

            {/* Brand */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center shadow-sm">
                <Heart className="w-4 h-4 text-white" />
              </div>
              <div className="hidden sm:block">
                <span className="font-bold text-slate-800 text-sm leading-none">MedFlow</span>
                <span className="ml-1 font-semibold text-sky-600 text-sm">Health</span>
              </div>
            </div>

            {/* Desktop nav links */}
            <nav className="hidden md:flex items-center gap-0.5 flex-1 justify-center">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = activeSection === id;
                return (
                  <button
                    key={id}
                    onClick={() => navigateTo(id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      active
                        ? 'bg-sky-100 text-sky-700 font-semibold'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </button>
                );
              })}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Book appointment CTA */}
              <button
                onClick={() => setIsNewAppointmentOpen(true)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 active:bg-sky-700 text-white font-semibold text-xs shadow-sm transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Book Appointment
              </button>

              {/* Notifications */}
              <button
                onClick={() => setIsNotificationDrawerOpen(true)}
                className="relative p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-sky-500 ring-2 ring-white" />
                )}
              </button>

              {/* Profile / role switcher */}
              <div className="relative">
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-lg hover:bg-slate-100 transition-all"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 flex items-center justify-center text-white font-bold text-xs shadow-sm">
                    {initial}
                  </div>
                  <span className="font-semibold text-slate-700 text-xs hidden sm:block">{firstName}</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                {isProfileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200/80 shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="font-bold text-slate-800 text-xs truncate">{patientName}</p>
                      <p className="text-[11px] text-slate-400 truncate">{profile?.email}</p>
                    </div>
                    <div className="py-1">
                      <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Switch Role (Demo)</div>
                      <button onClick={() => { switchDemoAccount('admin@medflow.local'); setIsProfileMenuOpen(false); }}
                        className="w-full px-3.5 py-2 text-left text-xs text-slate-700 hover:bg-purple-50 hover:text-purple-800 font-medium flex items-center gap-2.5 transition-colors">
                        <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0" /> Admin Command Center
                      </button>
                      <button onClick={() => { switchDemoAccount('doctor@medflow.local'); setIsProfileMenuOpen(false); }}
                        className="w-full px-3.5 py-2 text-left text-xs text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 font-medium flex items-center gap-2.5 transition-colors">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" /> Doctor Workstation
                      </button>
                      <button onClick={() => { switchDemoAccount('nurse@medflow.local'); setIsProfileMenuOpen(false); }}
                        className="w-full px-3.5 py-2 text-left text-xs text-slate-700 hover:bg-teal-50 hover:text-teal-800 font-medium flex items-center gap-2.5 transition-colors">
                        <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0" /> Nurse Station
                      </button>
                    </div>
                    <div className="border-t border-slate-100 pt-1">
                      <button onClick={() => logout()}
                        className="w-full px-3.5 py-2 text-left text-xs text-rose-600 hover:bg-rose-50 font-medium flex items-center gap-2 transition-colors">
                        <LogOut className="w-3.5 h-3.5" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile hamburger */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
              >
                {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Mobile dropdown nav */}
          {isMobileMenuOpen && (
            <div className="md:hidden border-t border-slate-100 py-3 grid grid-cols-3 gap-2">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = activeSection === id;
                return (
                  <button
                    key={id}
                    onClick={() => navigateTo(id)}
                    className={`flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl text-[11px] font-medium transition-all ${
                      active ? 'bg-sky-50 text-sky-700' : 'text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-sky-600' : ''}`} />
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </header>

      {/* ══════════════════════════════════════════════
          MAIN CONTENT — centered card stack
          ══════════════════════════════════════════════ */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-8 pb-24 md:pb-8 space-y-6">

        {/* Personal greeting */}
        <div className="pt-1">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Hello, {firstName} 👋
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {hospital?.name || 'City Memorial Hospital'} · Your personal health overview
          </p>
        </div>

        {/* ── Home ── */}
        {activeSection === 'home' && (
          <>
            <PatientAppointmentCard />
            <PatientHealthSnapshot />
            <PatientAISummary patientId="PAT-001" patientName={patientName} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <PatientTimeline />
              <PatientMedicines />
            </div>
            <PatientReports />
          </>
        )}

        {/* ── Appointments ── */}
        {activeSection === 'appointments' && (
          <>
            <PatientAppointmentCard />
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center shadow-xs">
              <Calendar className="w-10 h-10 text-sky-300 mx-auto mb-3" />
              <p className="font-semibold text-slate-600 text-sm">No other upcoming appointments</p>
              <p className="text-xs text-slate-400 mt-1">Book a new appointment with your care team</p>
              <button
                onClick={() => setIsNewAppointmentOpen(true)}
                className="mt-4 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Book Appointment
              </button>
            </div>
          </>
        )}

        {/* ── Health ── */}
        {activeSection === 'health' && (
          <>
            <PatientHealthSnapshot />
            <PatientTimeline />
            <PatientReports />
          </>
        )}

        {/* ── Medicines ── */}
        {activeSection === 'medicines' && (
          <PatientMedicines />
        )}

        {/* ── Reports ── */}
        {activeSection === 'reports' && (
          <PatientReports />
        )}

        {/* ── Patient AI ── */}
        {activeSection === 'patient_ai' && (
          <>
            <PatientAISummary patientId="PAT-001" patientName={patientName} />
            <PatientTimeline />
          </>
        )}
      </main>

      {/* ══════════════════════════════════════════════
          MOBILE BOTTOM NAVIGATION
          ══════════════════════════════════════════════ */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-slate-200/60 z-40">
        <div className="flex items-center justify-around px-1 py-1.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeSection === id;
            return (
              <button
                key={id}
                onClick={() => navigateTo(id)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all min-w-0 ${
                  active ? 'text-sky-600' : 'text-slate-400'
                }`}
              >
                <Icon className={`w-4.5 h-4.5 transition-transform ${active ? 'scale-110' : ''}`} />
                <span className={`text-[9px] font-medium truncate ${active ? 'font-bold' : ''}`}>{label}</span>
                {active && <span className="w-1 h-1 rounded-full bg-sky-500 mt-0.5" />}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
