'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import ProtectedRoute from '../../../components/auth/ProtectedRoute';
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

  return (
    <ProtectedRoute resource="dashboard" action="read">
      <AdminDashboard />
    </ProtectedRoute>
  );
}
