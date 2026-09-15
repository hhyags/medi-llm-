'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, getRoleDashboardPath } from '../../context/AuthContext';

/**
 * /dashboard — Role-based entry point.
 * Immediately redirects to the dedicated role dashboard:
 *   admin / receptionist → /dashboard/admin
 *   doctor               → /dashboard/doctor
 *   nurse                → /dashboard/nurse
 *   patient              → /dashboard/patient
 *   unauthenticated      → /login
 */
export default function DashboardPage() {
  const router = useRouter();
  const { role, loading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (loading) return; // wait for auth to resolve

    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }

    const target = getRoleDashboardPath(role);
    router.replace(target);
  }, [role, loading, isAuthenticated, router]);

  // Render a minimal spinner while auth resolves
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-purple-500/30 border-t-purple-500 animate-spin" />
        <p className="text-sm text-slate-400 font-medium">Loading your workspace...</p>
      </div>
    </div>
  );
}

