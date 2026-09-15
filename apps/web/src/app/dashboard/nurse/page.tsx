'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import ProtectedRoute from '../../../components/auth/ProtectedRoute';
import DashboardShell from '../../../components/dashboard/DashboardShell';
import NurseDashboard from '../../../components/dashboard/nurse/NurseDashboard';

export default function NurseDashboardPage() {
  const { role, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && role && role !== 'nurse') {
      const target =
        role === 'doctor' ? '/dashboard/doctor' :
        role === 'patient' ? '/dashboard/patient' :
        '/dashboard/admin';
      router.replace(target);
    }
  }, [role, loading, router]);

  // Guard: Never render NurseDashboard while loading, when role is unresolved, or for non-nurse roles
  if (loading || !role || role !== 'nurse') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-4 border-teal-500/30 border-t-teal-500 animate-spin" />
          <p className="text-sm text-slate-400 font-medium">Verifying nurse station access...</p>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute resource="dashboard" action="read">
      <DashboardShell>
        <NurseDashboard />
      </DashboardShell>
    </ProtectedRoute>
  );
}
