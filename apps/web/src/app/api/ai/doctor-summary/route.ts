// MedFlow AI CRM — Doctor AI Clinical Summary API
import { NextRequest, NextResponse } from 'next/server';
import { doctorClinicalSummaryService } from '../../../../lib/services/doctorClinicalSummaryService';
import { resolveServerAuth, SecurityError } from '../../../../lib/services/dataProjectionService';

export async function POST(req: NextRequest) {
  try {
    const auth = resolveServerAuth(req.headers);

    // Patients are strictly forbidden from calling Doctor AI Clinical Summary
    if (auth.role === 'patient') {
      return NextResponse.json(
        { error: 'Forbidden: Patients cannot access clinical decision support summaries.' },
        { status: 403 }
      );
    }

    if (auth.role !== 'doctor' && auth.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Doctor or Clinical Admin role required.' },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const patientId = body.patientId || 'PAT-001';
    const hospitalId = auth.hospitalId || 'hospital_001';

    const summary = await doctorClinicalSummaryService.generateSummary(patientId, hospitalId, auth);
    return NextResponse.json({ success: true, summary });
  } catch (err: any) {
    if (err instanceof SecurityError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to generate clinical summary.' }, { status: 500 });
  }
}
