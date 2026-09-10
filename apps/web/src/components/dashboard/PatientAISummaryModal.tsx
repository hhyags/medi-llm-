'use client';

// MedFlow AI CRM — Patient AI Health Summary Modal (9 Plain-Language Sections)
import React from 'react';
import { X, Heart, Sparkles, AlertCircle, HelpCircle, Pill, Calendar, FileText, CheckCircle2 } from 'lucide-react';
import { PatientAISummary } from '../../types/medflow';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  summary: PatientAISummary | null;
  patientName: string;
  loading: boolean;
}

export default function PatientAISummaryModal({
  isOpen,
  onClose,
  summary,
  patientName,
  loading
}: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-amber-200 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30 shadow-xs">
              <Heart className="w-5 h-5 text-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black tracking-tight">Your Personal Health Summary</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-white/20 text-white border border-white/30">
                  Easy Read
                </span>
              </div>
              <p className="text-xs text-amber-100 mt-0.5">
                Simple, plain-language health overview for <strong>{patientName}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-800 text-sm scrollbar-thin">
          {loading ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-10 h-10 mx-auto border-3 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="font-bold text-slate-700 text-sm">Preparing your easy-to-read summary...</p>
              <p className="text-xs text-slate-400">Translating clinical notes into clear everyday language.</p>
            </div>
          ) : summary ? (
            <>
              {/* Important Medical Disclaimer */}
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-900">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Important Notice:</strong> This summary is for your personal learning and preparation. It is not a diagnosis. Never change your doses or stop taking your medicines without talking to your doctor first.
                </div>
              </div>

              {/* 1. Health Overview */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  1. Your Health Overview
                </h4>
                <p className="text-slate-800 leading-relaxed font-medium">{summary.yourHealthOverview}</p>
              </div>

              {/* 2 & 3. Recent Visits & Current Care */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white border border-slate-200">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2">2. Recent Visits</h4>
                  <ul className="text-xs text-slate-700 space-y-1.5 list-disc pl-4">
                    {summary.recentVisits.map((v, i) => (
                      <li key={i}>{v}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2">3. Current Care Focus</h4>
                  <p className="text-xs text-slate-800 leading-relaxed font-medium">{summary.currentCare}</p>
                </div>
              </div>

              {/* 4. Medicines */}
              <div className="p-4 rounded-2xl bg-white border border-emerald-200">
                <h4 className="text-xs font-black text-emerald-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Pill className="w-3.5 h-3.5 text-emerald-600" />
                  4. Your Medicines & Simple Directions
                </h4>
                <div className="space-y-2">
                  {summary.medicines.map((m, i) => (
                    <div key={i} className="p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-100 text-xs">
                      <div className="font-bold text-emerald-950">{m.name}</div>
                      <div className="text-emerald-800 mt-0.5">{m.instructions}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5 & 6. Allergies & Recent Tests */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white border border-slate-200">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2">5. Allergies on Record</h4>
                  <ul className="text-xs text-slate-700 space-y-1 list-disc pl-4">
                    {summary.allergies.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2">6. Recent Tests & Reports</h4>
                  <ul className="text-xs text-slate-700 space-y-1 list-disc pl-4">
                    {summary.recentTestsReports.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 7. Upcoming Appointments */}
              <div className="p-4 rounded-2xl bg-sky-50/60 border border-sky-200">
                <h4 className="text-xs font-black text-sky-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-sky-600" />
                  7. Upcoming Clinic Appointments
                </h4>
                <ul className="text-xs text-sky-950 font-medium space-y-1 list-disc pl-4">
                  {summary.upcomingAppointments.map((apt, i) => (
                    <li key={i}>{apt}</li>
                  ))}
                </ul>
              </div>

              {/* 8. Follow-up Instructions */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2">8. Helpful Everyday Instructions</h4>
                <ul className="text-xs text-slate-700 space-y-1.5 list-disc pl-4">
                  {summary.followUpInstructions.map((inst, i) => (
                    <li key={i}>{inst}</li>
                  ))}
                </ul>
              </div>

              {/* 9. Questions for Your Doctor */}
              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-200">
                <h4 className="text-xs font-black text-purple-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-purple-600" />
                  9. Good Questions to Ask at Your Next Visit
                </h4>
                <ul className="text-xs text-purple-950 font-medium space-y-1.5 list-disc pl-4">
                  {summary.questionsForYourDoctor.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <p className="text-slate-500 text-center py-10">No summary available.</p>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span>Remember: If you ever feel unwell, call your clinic or emergency services.</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
}
