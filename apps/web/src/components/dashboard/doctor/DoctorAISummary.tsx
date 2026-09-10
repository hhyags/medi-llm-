'use client';

import React, { useState } from 'react';
import { Sparkles, ShieldCheck, ChevronRight, FileText, Activity } from 'lucide-react';
import DoctorAISummaryModal from '../DoctorAISummaryModal';
import { DoctorAISummary as DoctorAISummaryType } from '../../../types/medflow';

interface DoctorAISummaryProps {
  patientId?: string;
  patientName?: string;
}

export default function DoctorAISummary({
  patientId = 'PAT-001',
  patientName = 'John Doe'
}: DoctorAISummaryProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [summaryData, setSummaryData] = useState<DoctorAISummaryType | null>(null);
  const [loading, setLoading] = useState(false);

  const handleOpenSummary = async () => {
    setIsOpen(true);
    setLoading(true);
    try {
      const res = await fetch('/api/ai/doctor-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId })
      });
      if (res.ok) {
        const json = await res.json();
        setSummaryData(json.summary);
      }
    } catch (err) {
      console.error('Failed to load Doctor AI summary:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="rounded-2xl bg-gradient-to-br from-emerald-900 via-slate-900 to-teal-950 p-6 text-white shadow-md relative overflow-hidden">
        {/* Subtle decorative background ring */}
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Clinical Decision Support (CDS)</span>
            </div>

            <h3 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-2">
              Doctor AI Clinical Summary
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              Patient: <span className="font-semibold text-white">{patientName}</span> • Instant longitudinal synthesis of active conditions, vitals trends, allergy risks, and clinical review flags derived strictly from EHR source records.
            </p>

            <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-1">
              <span className="flex items-center gap-1 text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" /> 14 Structured CDS Sections
              </span>
              <span>•</span>
              <span>Facts vs Considerations Separated</span>
              <span>•</span>
              <span>Zero Hallucinations</span>
            </div>
          </div>

          <button
            onClick={handleOpenSummary}
            className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-900/40 transition-all shrink-0 self-start sm:self-auto cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>Generate Clinical Summary</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <DoctorAISummaryModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        summary={summaryData}
        patientName={patientName}
        patientId={patientId}
        loading={loading}
      />
    </>
  );
}
