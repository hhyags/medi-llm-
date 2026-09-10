'use client';

import React from 'react';
import { Calendar, Clock, MapPin, Stethoscope, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface PatientAppointmentCardProps {
  onViewAppointment?: () => void;
}

export default function PatientAppointmentCard({ onViewAppointment }: PatientAppointmentCardProps) {
  return (
    <div className="rounded-3xl bg-gradient-to-br from-sky-500 via-sky-600 to-indigo-600 p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
      {/* Decorative subtle background elements */}
      <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-10 -mb-10 w-32 h-32 rounded-full bg-indigo-400/20 blur-xl pointer-events-none"></div>

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-bold tracking-wide uppercase">
            <Calendar className="w-3.5 h-3.5" />
            <span>Next Appointment</span>
          </div>

          <div>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Dr. Sarah Chen
            </h3>
            <p className="text-sky-100 font-medium text-sm mt-0.5">
              Cardiology Specialist • Routine Blood Pressure Follow-up
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-white/90 pt-1">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10">
              <Calendar className="w-4 h-4 text-sky-200" />
              <span>Thursday, September 10</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10">
              <Clock className="w-4 h-4 text-sky-200" />
              <span>10:30 AM</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10">
              <MapPin className="w-4 h-4 text-sky-200" />
              <span>Room 204, OPD Wing</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <Link
            href="/appointments"
            className="px-5 py-3 rounded-2xl bg-white text-sky-700 hover:bg-sky-50 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-sky-900/20 transition-all cursor-pointer"
          >
            <span>View Appointment</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
