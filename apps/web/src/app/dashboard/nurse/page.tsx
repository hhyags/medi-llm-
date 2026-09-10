'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import ProtectedRoute from '../../../components/auth/ProtectedRoute';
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

  return (
    <ProtectedRoute resource="dashboard" action="read">
      <NurseDashboard />
    </ProtectedRoute>
  );
}
