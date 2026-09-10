'use client';

import React, { useState } from 'react';
import { Sparkles, ChevronRight, Heart, ShieldCheck } from 'lucide-react';
import PatientAISummaryModal from '../PatientAISummaryModal';
import { PatientAISummary as PatientAISummaryType } from '../../../types/medflow';

interface PatientAISummaryProps {
  patientId?: string;
  patientName?: string;
}

export default function PatientAISummary({
  patientId = 'PAT-001',
  patientName = 'Rahul Sharma'
}: PatientAISummaryProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [summaryData, setSummaryData] = useState<PatientAISummaryType | null>(null);
  const [loading, setLoading] = useState(false);

  const handleOpenSummary = async () => {
    setIsOpen(true);
    setLoading(true);
    try {
      const res = await fetch('/api/ai/patient-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId })
      });
      if (res.ok) {
        const json = await res.json();
        setSummaryData(json.summary);
      }
    } catch (err) {
      console.error('Failed to load Patient AI summary:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="rounded-3xl bg-gradient-to-br from-indigo-900 via-sky-900 to-slate-900 p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 rounded-full bg-sky-400/10 blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/20 text-sky-200 border border-sky-400/30 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-sky-300" />
              <span>Patient AI Health Companion</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Understand your health in simple language.
            </h3>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Have questions about your medicines, lab test results, or next visit? Your private Patient AI translates complex medical terms into clear, comforting language.
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs text-sky-200/80 pt-1">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-400" /> 9 Friendly Health Summaries
              </span>
              <span>•</span>
              <span>No Medical Jargon</span>
              <span>•</span>
              <span>Safe Guidance</span>
            </div>
          </div>

          <button
            onClick={handleOpenSummary}
            className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-sky-400 to-indigo-400 hover:from-sky-300 hover:to-indigo-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-sky-950/40 transition-all shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>Open Health Summary</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <PatientAISummaryModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        summary={summaryData}
        patientName={patientName}
        loading={loading}
      />
    </>
  );
}
