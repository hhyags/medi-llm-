'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';

export default function SettingsPage() {
  const router = useRouter();
  const { role, loading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }

    if (role === 'admin' || role === 'receptionist') {
      router.replace('/dashboard/admin?section=settings');
    } else if (role === 'doctor') {
      router.replace('/dashboard/doctor');
    } else if (role === 'nurse') {
      router.replace('/dashboard/nurse');
    } else {
      router.replace('/dashboard/patient');
    }
  }, [role, loading, isAuthenticated, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-purple-500/30 border-t-purple-500 animate-spin" />
        <p className="text-sm text-slate-400 font-medium">Opening settings...</p>
      </div>
    </div>
  );
}
