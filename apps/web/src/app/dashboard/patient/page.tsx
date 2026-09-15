'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import ProtectedRoute from '../../../components/auth/ProtectedRoute';
import DashboardShell from '../../../components/dashboard/DashboardShell';
import PatientDashboard from '../../../components/dashboard/patient/PatientDashboard';

export default function PatientDashboardPage() {
  const { role, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && role && role !== 'patient') {
      const target =
        role === 'doctor' ? '/dashboard/doctor' :
        role === 'nurse' ? '/dashboard/nurse' :
        '/dashboard/admin';
      router.replace(target);
    }
  }, [role, loading, router]);

  // Guard: Never render PatientDashboard while loading, when role is unresolved, or for non-patient roles
  if (loading || !role || role !== 'patient') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-4 border-sky-500/30 border-t-sky-500 animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Loading your health portal...</p>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute resource="dashboard" action="read">
      <DashboardShell>
        <PatientDashboard />
      </DashboardShell>
    </ProtectedRoute>
  );
}
