'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import ProtectedRoute from '../../../components/auth/ProtectedRoute';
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

  return (
    <ProtectedRoute resource="dashboard" action="read">
      <PatientDashboard />
    </ProtectedRoute>
  );
}
