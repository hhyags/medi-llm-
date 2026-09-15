'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import AdminSidebar from './AdminSidebar';
import AdminOverview from './AdminOverview';
import AdminHospitalCapacity from './AdminHospitalCapacity';
import AdminAppointmentOperations from './AdminAppointmentOperations';
import AdminAnalytics from './AdminAnalytics';
import AdminActivityFeed from './AdminActivityFeed';
import SimulationControlPanel from '../SimulationControlPanel';
import { AdminWebhookMonitor } from '../AdminWebhookMonitor';
import PatientsView from '../../patients/PatientsView';
import AICallingView from '../../calling/AICallingView';
import SettingsView from '../../settings/SettingsView';
import { useAuth } from '../../../context/AuthContext';
import { useMedFlow } from '../../../context/MedFlowContext';
import { Search, Bell, LogOut, ChevronDown, Circle } from 'lucide-react';
import { AdminAnalyticsSkeleton } from '../common/DashboardSkeletons';

export default function AdminDashboard() {
  const { profile, hospital, logout, switchDemoAccount } = useAuth();
  const { appointments, auditLogs, setIsNotificationDrawerOpen, unreadNotificationCount } = useMedFlow();
  const searchParams = useSearchParams();

  const initialSection = searchParams?.get('section') || 'overview';
  const [activeSection, setActiveSection] = useState(initialSection);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);

  useEffect(() => {
    const s = searchParams?.get('section');
    if (s) setActiveSection(s);
  }, [searchParams]);
  const [currentTime, setCurrentTime] = useState('');

  // Live clock
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    async function loadAdminData() {
      try {
        const res = await fetch('/api/dashboard/admin', {
          headers: {
            'x-user-role': 'admin',
            'x-user-email': profile?.email || 'admin@medflow.local',
            'x-hospital-id': hospital?.hospitalId || 'hospital_001'
          }
        });
        if (res.ok) {
          const json = await res.json();
          setDashboardData(json);
        }
      } catch (err) {
        console.error('Failed to load admin dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAdminData();
  }, [profile, hospital]);

  if (loading) {
    return (
      <div className="flex h-screen bg-slate-950 text-slate-100">
        <AdminSidebar activeSection={activeSection} onSelectSection={setActiveSection} />
        <div className="flex-1 p-8 overflow-y-auto">
          <AdminAnalyticsSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-100/50 font-sans text-slate-900 overflow-hidden">

      {/* ══════════════════════════════════════════════
          LEFT SIDEBAR — dark command center
          ══════════════════════════════════════════════ */}
      <AdminSidebar activeSection={activeSection} onSelectSection={setActiveSection} />

      {/* ══════════════════════════════════════════════
          MAIN OPERATIONAL AREA
          ══════════════════════════════════════════════ */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* ── Operational Header ── */}
        <header className="h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between shrink-0 z-20 shadow-xs">
          <div className="flex items-center gap-4">
            {/* Hospital + live clock */}
            <div>
              <h1 className="text-sm font-extrabold text-slate-900 tracking-tight">
                Hospital Command Center
                <span className="ml-2 text-[10px] font-semibold text-slate-500 font-normal">
                  {hospital?.name || 'City Memorial Hospital'}
                </span>
              </h1>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
                <span className="font-mono font-medium text-slate-600">{currentTime}</span>
                <span>·</span>
                <span>Operational Status:
                  <span className="text-emerald-600 font-semibold"> Optimal</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Global search */}
            <div className="relative hidden lg:block">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search staff, patients, departments…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-60 pl-8.5 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>

            {/* Notifications */}
            <button
              onClick={() => setIsNotificationDrawerOpen(true)}
              className="relative p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            >
              <Bell className="w-4.5 h-4.5" />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
              )}
            </button>

            {/* Admin profile / role switcher */}
            <div className="relative">
              <button
                onClick={() => setIsRoleMenuOpen(!isRoleMenuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200/80 transition-all text-xs"
              >
                <div className="w-7 h-7 rounded-lg bg-purple-600 flex items-center justify-center text-white font-bold text-xs shadow-sm">
                  A
                </div>
                <div className="hidden sm:block text-left">
                  <span className="font-bold text-purple-900 block leading-none text-xs">Admin</span>
                  <span className="text-[10px] text-purple-600">Switch Role</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-purple-700" />
              </button>

              {isRoleMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1.5 border-b border-slate-100 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    Switch Workspace Role
                  </div>
                  <button onClick={() => { switchDemoAccount('doctor@medflow.local'); setIsRoleMenuOpen(false); }}
                    className="w-full px-3.5 py-2 text-left text-xs text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 font-medium flex items-center gap-2.5 transition-colors">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" /> Doctor Workstation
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
            2-COLUMN LAYOUT: ops content (flex-1) + persistent live feed (w-80)
            ══════════════════════════════════════════════ */}
        <div className="flex-1 flex overflow-hidden">

          {/* Left: main operational sections */}
          <main className="flex-1 overflow-y-auto p-5 space-y-5 min-w-0">

            {activeSection === 'overview' && (
              <>
                <AdminOverview metrics={dashboardData?.metrics} />
                <AdminHospitalCapacity />
                <AdminAppointmentOperations appointments={appointments} />
                <AdminAnalytics />
                <SimulationControlPanel />
              </>
            )}

            {activeSection === 'operations' && (
              <div className="space-y-5">
                <AdminHospitalCapacity />
                <AdminAppointmentOperations appointments={appointments} />
              </div>
            )}

            {activeSection === 'analytics' && (
              <div className="space-y-5">
                <AdminAnalytics />
                <AdminOverview metrics={dashboardData?.metrics} />
              </div>
            )}

            {activeSection === 'simulation' && (
              <div className="space-y-5">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                  <h2 className="text-sm font-bold text-slate-900 mb-1">Synthea Simulation Engine</h2>
                  <p className="text-xs text-slate-500 mb-4">
                    Controls the accelerated chronological hospital clock — generating patient arrivals, observations, lab events, and doctor reviews.
                  </p>
                  <SimulationControlPanel />
                </div>
              </div>
            )}

            {activeSection === 'webhooks' && (
              <div className="space-y-5">
                <AdminWebhookMonitor />
              </div>
            )}

            {activeSection === 'audit' && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-3">Enterprise Audit Trail</h3>
                {(auditLogs || []).length === 0 ? (
                  <div className="text-center py-8 text-slate-400 text-xs">No audit events recorded yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {(auditLogs || []).slice(0, 20).map((log, idx) => (
                      <div key={log.id || idx} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <span className="font-semibold text-slate-800">{log.action}</span>
                          <span className="text-slate-400 font-mono text-[10px] ml-2">by {log.userRole}</span>
                        </div>
                        <span className="text-slate-400 font-mono text-[11px] shrink-0">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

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

            {activeSection === 'appointments' && (
              <div className="space-y-5">
                <AdminAppointmentOperations appointments={appointments} />
              </div>
            )}

            {activeSection === 'settings' && (
              <div className="space-y-5">
                <SettingsView />
              </div>
            )}

            {(activeSection === 'doctors' || activeSection === 'nurses' || activeSection === 'users') && (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-xs">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
                  <Search className="w-5 h-5 text-slate-400" />
                </div>
                <p className="font-semibold text-slate-600 text-sm capitalize">{activeSection.replace('_', ' ')} Management</p>
                <p className="text-xs text-slate-400 mt-1">Staff directory and role management available via Settings.</p>
              </div>
            )}
          </main>

          {/* Right: persistent live hospital activity feed */}
          <aside className="w-80 shrink-0 border-l border-slate-200/80 bg-white overflow-hidden flex flex-col hidden xl:flex">
            <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/80 shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Live Activity</h2>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">Hospital events stream</p>
            </div>
            <div className="flex-1 overflow-y-auto">
              <AdminActivityFeed events={dashboardData?.recentEvents} compact />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
