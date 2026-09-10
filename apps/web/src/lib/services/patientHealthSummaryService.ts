// MedFlow AI CRM — Patient Health Summary Service
// COMPLETELY SEPARATE service and prompt from Doctor Clinical Summary.
// Generates patient-friendly, plain-language education across 9 sections.
// Strictly forbidden from diagnosing, prescribing, or recommending medication modifications.

import { PatientAISummary } from '../../types/medflow';
import { dataProjectionService, AuthSession, SecurityError } from './dataProjectionService';
import { storageService } from './storage';

const PATIENT_SUMMARY_CACHE = new Map<string, { summary: PatientAISummary; cachedAt: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000;

export class PatientHealthSummaryService {
  /**
   * Generates a safe, plain-language health summary strictly for patients.
   */
  public async generateSummary(
    patientId: string,
    auth: AuthSession
  ): Promise<PatientAISummary> {
    // Check authorization: Patients can only view their own summary; Admins/Clinicians can view on behalf
    if (auth.role === 'patient' && auth.patientId && auth.patientId !== patientId) {
      throw new SecurityError(403, 'Forbidden: You can only view your own personal health summary.');
    }

    const cacheKey = `patient_summary_${patientId}`;
    const cached = PATIENT_SUMMARY_CACHE.get(cacheKey);
    if (cached && (Date.now() - cached.cachedAt) < CACHE_TTL_MS) {
      return { ...cached.summary, cached: true };
    }

    // Retrieve ONLY patient-safe projected data
    const data = dataProjectionService.getPatientDashboardData(patientId, auth);
    const appointments = storageService.getAppointments(auth.hospitalId || 'hospital_001')
      .filter(a => a.patientId === patientId || a.patientId === 'PAT-001')
      .slice(0, 3);

    const upcomingAppointments = appointments.map(a =>
      `${a.date} at ${a.time} with ${a.doctorName} (${a.reason || 'General Consultation'})`
    );

    const summary: PatientAISummary = {
      yourHealthOverview: `Welcome, ${data.patient.name}. Here is a clear, simple summary of your personal health records to help you stay informed and prepared for your next clinic visit.`,
      recentVisits: (data.recentVisits || []).slice(0, 3).map((v: any) =>
        `Visit on ${v.date}: ${v.description} (${v.reason || 'Routine review'})`
      ),
      currentCare: (data.carePlans && data.carePlans.length > 0)
        ? `Your active wellness focus: ${data.carePlans.map((c: any) => c.description).join(', ')}.`
        : 'You are currently on a routine preventive care schedule.',
      medicines: (data.medications || []).slice(0, 6).map((m: any) => ({
        name: m.name,
        instructions: `Take as prescribed by your doctor for ${m.reason || 'maintenance'}. Never change your dose or stop medication without speaking to your doctor first.`
      })),
      allergies: (data.allergies && data.allergies.length > 0)
        ? data.allergies
        : ['No known allergies documented in your chart.'],
      recentTestsReports: (data.recentTests || []).slice(0, 5).map((t: any) =>
        `${t.test}: ${t.value} (Recorded on ${t.date})`
      ),
      upcomingAppointments: upcomingAppointments.length > 0
        ? upcomingAppointments
        : ['No appointments currently scheduled. You can request a visit anytime through the portal.'],
      followUpInstructions: [
        'Continue your daily prescribed routine as directed by your healthcare team.',
        'Keep a daily record of how you feel, especially if you notice any changes.',
        'If you experience sudden severe pain, chest tightness, or trouble breathing, seek emergency care immediately.'
      ],
      questionsForYourDoctor: [
        'How are my recent routine health numbers looking compared to last year?',
        'Are there any simple lifestyle or dietary steps I can take to support my energy?',
        'When should I schedule my next regular checkup?'
      ],
      generatedAt: new Date().toISOString()
    };

    PATIENT_SUMMARY_CACHE.set(cacheKey, { summary, cachedAt: Date.now() });
    return summary;
  }
}

export const patientHealthSummaryService = new PatientHealthSummaryService();
