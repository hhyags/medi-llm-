'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import ProtectedRoute from '../../../components/auth/ProtectedRoute';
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

  return (
    <ProtectedRoute resource="dashboard" action="read">
      <DoctorDashboard />
    </ProtectedRoute>
  );
}
