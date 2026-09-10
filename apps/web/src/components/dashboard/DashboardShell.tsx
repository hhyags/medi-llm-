'use client';

import React from 'react';
import AddPatientModal from '../patients/AddPatientModal';
import NewAppointmentModal from '../appointments/NewAppointmentModal';
import RescheduleModal from '../appointments/RescheduleModal';
import PatientProfileDrawer from '../patients/PatientProfileDrawer';
import AICallModal from '../calling/AICallModal';
import NotificationDrawer from '../common/NotificationDrawer';

/**
 * DashboardShell — lightweight wrapper for role-specific dashboard pages.
 *
 * Unlike AppLayout (which adds Navbar + footer for shared routes like /chat,
 * /calling, /records), this shell provides ONLY the global modal layer.
 * Each role dashboard (Admin, Doctor, Nurse, Patient) renders its own
 * sidebar, header, and content — the shell just ensures modals triggered
 * via MedFlowContext (notifications, appointments, calls, etc.) are
 * actually rendered in the DOM.
 */
interface DashboardShellProps {
  children: React.ReactNode;
}

export default function DashboardShell({ children }: DashboardShellProps) {
  return (
    <>
      {children}

      {/* Global modals — triggered via MedFlowContext setters */}
      <AddPatientModal />
      <NewAppointmentModal />
      <RescheduleModal />
      <PatientProfileDrawer />
      <AICallModal />
      <NotificationDrawer />
    </>
  );
}
