'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import ProtectedRoute from '../../../components/auth/ProtectedRoute';
import DashboardShell from '../../../components/dashboard/DashboardShell';
import AdminDashboard from '../../../components/dashboard/admin/AdminDashboard';

export default function AdminDashboardPage() {
  const { role, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && role && role !== 'admin' && role !== 'receptionist') {
      const target =
        role === 'doctor' ? '/dashboard/doctor' :
        role === 'nurse' ? '/dashboard/nurse' :
        role === 'patient' ? '/dashboard/patient' :
        '/dashboard/admin';
      router.replace(target);
    }
  }, [role, loading, router]);

  // Guard: Never render AdminDashboard while loading, when role is unresolved, or for non-admin roles
  if (loading || !role || (role !== 'admin' && role !== 'receptionist')) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-4 border-purple-500/30 border-t-purple-500 animate-spin" />
          <p className="text-sm text-slate-400 font-medium">Verifying administrator access...</p>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute resource="dashboard" action="read">
      <DashboardShell>
        <AdminDashboard />
      </DashboardShell>
    </ProtectedRoute>
  );
}
