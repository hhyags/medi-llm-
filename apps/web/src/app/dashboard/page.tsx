'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';

/**
 * /dashboard — Role-based entry point.
 * Immediately redirects to the dedicated role dashboard:
 *   admin   → /dashboard/admin
 *   doctor  → /dashboard/doctor
 *   nurse   → /dashboard/nurse
 *   patient → /dashboard/patient
 */
export default function DashboardPage() {
  const router = useRouter();
  const { role, loading } = useAuth();

  useEffect(() => {
    if (loading) return; // wait for auth to resolve

    switch (role) {
      case 'admin':
        router.replace('/dashboard/admin');
        break;
      case 'doctor':
        router.replace('/dashboard/doctor');
        break;
      case 'nurse':
        router.replace('/dashboard/nurse');
        break;
      case 'patient':
        router.replace('/dashboard/patient');
        break;
      default:
        // Fallback: unauthenticated users go to admin (ProtectedRoute will redirect to /login)
        router.replace('/dashboard/admin');
        break;
    }
  }, [role, loading, router]);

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

