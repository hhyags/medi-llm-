'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import ProtectedRoute from '../../../components/auth/ProtectedRoute';
import DashboardShell from '../../../components/dashboard/DashboardShell';
import DoctorDashboard from '../../../components/dashboard/doctor/DoctorDashboard';

export default function DoctorDashboardPage() {
  const { role, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && role && role !== 'doctor') {
      const target =
        role === 'patient' ? '/dashboard/patient' :
        role === 'nurse' ? '/dashboard/nurse' :
        '/dashboard/admin';
      router.replace(target);
    }
  }, [role, loading, router]);

  // Guard: Never render DoctorDashboard while loading, when role is unresolved, or for non-doctor roles
  if (loading || !role || role !== 'doctor') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-4 border-emerald-500/30 border-t-emerald-500 animate-spin" />
          <p className="text-sm text-slate-400 font-medium">Verifying doctor access...</p>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute resource="dashboard" action="read">
      <DashboardShell>
        <DoctorDashboard />
      </DashboardShell>
    </ProtectedRoute>
  );
}
