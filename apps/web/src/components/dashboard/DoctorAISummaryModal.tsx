'use client';

// MedFlow AI CRM — Doctor AI Clinical Decision Support Modal (14 Sections)
import React from 'react';
import { X, Stethoscope, AlertTriangle, ShieldCheck, CheckCircle2, FileText, Sparkles, HelpCircle } from 'lucide-react';
import { DoctorAISummary } from '../../types/medflow';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  summary: DoctorAISummary | null;
  patientName: string;
  patientId: string;
  loading: boolean;
}

export default function DoctorAISummaryModal({
  isOpen,
  onClose,
  summary,
  patientName,
  patientId,
  loading
}: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-200 bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-800 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30 shadow-xs">
              <Stethoscope className="w-5 h-5 text-emerald-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black tracking-tight">Doctor AI Clinical Summary</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-white/20 text-emerald-100 border border-white/30">
                  CDS v2.4
                </span>
              </div>
              <p className="text-xs text-emerald-100 mt-0.5">
                Comprehensive 14-section EHR synthesis for <strong>{patientName}</strong> ({patientId})
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-800 text-sm scrollbar-thin">
          {loading ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-10 h-10 mx-auto border-3 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="font-bold text-slate-700 text-sm">Synthesizing clinical dossier...</p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Correlating Synthea conditions, vitals, active medications, care plans, and risk red-flags.
              </p>
            </div>
          ) : summary ? (
            <>
              {/* Mandatory Clinical Decision Support Disclaimer */}
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-900">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Clinical Decision Support Disclaimer:</strong> This summary is generated to support physician review. Facts are derived from EHR documentation. The licensed clinician remains solely responsible for all diagnoses, orders, and treatment decisions.
                </div>
              </div>

              {/* Documented Facts vs Considerations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="text-xs font-black uppercase text-slate-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Documented Facts (Verified EHR)
                  </span>
                  <ul className="text-xs text-slate-700 space-y-1 list-disc pl-4 font-medium">
                    {summary.factsVsConsiderations.documentedFacts.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-cyan-50/60 border border-cyan-200 space-y-2">
                  <span className="text-xs font-black uppercase text-cyan-900 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
                    Clinical Considerations
                  </span>
                  <ul className="text-xs text-cyan-950 space-y-1 list-disc pl-4 font-medium">
                    {summary.factsVsConsiderations.clinicalConsiderations.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 14 Sections Breakdown */}
              <div className="space-y-4">
                {/* 1. Patient Overview */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">1. Patient Overview</h4>
                  <p className="font-semibold text-slate-900">{summary.patientOverview}</p>
                </div>

                {/* 2. Current Visit Context */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">2. Current Visit Context</h4>
                  <p className="text-slate-800">{summary.currentVisitContext}</p>
                </div>

                {/* 3. Relevant Medical History */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">3. Relevant Medical History</h4>
                  <p className="text-slate-800">{summary.relevantMedicalHistory}</p>
                </div>

                {/* 4 & 5. Active Conditions & Allergies */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white border border-slate-200">
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1.5">4. Active Conditions</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {summary.activeConditions.map((cond, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-800 border border-slate-200">
                          {cond}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-rose-200">
                    <h4 className="text-xs font-black text-rose-700 uppercase tracking-wider mb-1.5">5. Allergies</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {summary.allergies.map((all, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-50 text-rose-800 border border-rose-200">
                          {all}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 6. Current Medications */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1.5">6. Current Medications</h4>
                  <ul className="text-xs text-slate-800 space-y-1 list-disc pl-4">
                    {summary.currentMedications.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>

                {/* 7 & 8. Investigations & Procedures */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white border border-slate-200">
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1.5">7. Recent Investigations & Labs</h4>
                    <ul className="text-xs text-slate-800 space-y-1 list-disc pl-4">
                      {summary.recentInvestigations.map((inv, i) => (
                        <li key={i}>{inv}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-slate-200">
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1.5">8. Recent Procedures</h4>
                    <ul className="text-xs text-slate-800 space-y-1 list-disc pl-4">
                      {summary.recentProcedures.map((pr, i) => (
                        <li key={i}>{pr}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* 9 & 10. Clinical Events & Trends */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white border border-slate-200">
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">9. Recent Clinical Events</h4>
                    <ul className="text-xs text-slate-800 space-y-1 list-disc pl-4">
                      {summary.recentClinicalEvents.map((evt, i) => (
                        <li key={i}>{evt}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-slate-200">
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">10. Relevant Trends</h4>
                    <ul className="text-xs text-slate-800 space-y-1 list-disc pl-4">
                      {summary.relevantTrends.map((tr, i) => (
                        <li key={i}>{tr}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* 11. Risk & Red-Flags */}
                <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-200">
                  <h4 className="text-xs font-black text-rose-800 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    11. Important Risk / Red-Flag Information
                  </h4>
                  <ul className="text-xs text-rose-950 font-medium space-y-1 list-disc pl-4">
                    {summary.importantRiskRedFlags.map((rf, i) => (
                      <li key={i}>{rf}</li>
                    ))}
                  </ul>
                </div>

                {/* 12, 13, 14. Follow-ups, Questions, Missing Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-white border border-slate-200">
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">12. Outstanding Follow-ups</h4>
                    <ul className="text-xs text-slate-700 space-y-1 list-disc pl-4">
                      {summary.outstandingFollowUps.map((fu, i) => (
                        <li key={i}>{fu}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-slate-200">
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">13. Questions for Review</h4>
                    <ul className="text-xs text-slate-700 space-y-1 list-disc pl-4">
                      {summary.questionsForDoctorReview.map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-slate-200">
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">14. Missing Information</h4>
                    <ul className="text-xs text-slate-500 space-y-1 list-disc pl-4 italic">
                      {summary.missingInformation.map((mi, i) => (
                        <li key={i}>{mi}</li>
                      ))}
                    </ul>
                  </div>
                </div>

              </div>
            </>
          ) : (
            <p className="text-slate-500 text-center py-10">No summary data available.</p>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span>Generated: {summary?.generatedAt ? new Date(summary.generatedAt).toLocaleTimeString() : 'Ready'}</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors"
          >
            Close Dossier
          </button>
        </div>

      </div>
    </div>
  );
}
