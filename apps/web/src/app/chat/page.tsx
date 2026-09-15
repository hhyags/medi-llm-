'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';

export default function ChatPage() {
  const router = useRouter();
  const { role, loading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }

    if (role === 'doctor') {
      router.replace('/dashboard/doctor?section=doctor_ai');
    } else if (role === 'patient') {
      router.replace('/dashboard/patient');
    } else if (role === 'nurse') {
      router.replace('/dashboard/nurse');
    } else {
      router.replace('/dashboard/admin');
    }
  }, [role, loading, isAuthenticated, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-500/30 border-t-indigo-500 animate-spin" />
        <p className="text-sm text-slate-400 font-medium">Opening AI assistant...</p>
      </div>
    </div>
  );
}
