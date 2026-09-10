// MedFlow AI CRM — Patient AI Health Summary API
import { NextRequest, NextResponse } from 'next/server';
import { patientHealthSummaryService } from '../../../../lib/services/patientHealthSummaryService';
import { resolveServerAuth, SecurityError } from '../../../../lib/services/dataProjectionService';

export async function POST(req: NextRequest) {
  try {
    const auth = resolveServerAuth(req.headers);

    const body = await req.json().catch(() => ({}));
    const requestedPatientId = body.patientId || auth.patientId || 'PAT-001';

    // Strict ownership verification: patient can only view their own
    if (auth.role === 'patient' && auth.patientId && auth.patientId !== requestedPatientId) {
      return NextResponse.json(
        { error: 'Forbidden: Access to another patient health summary is strictly denied.' },
        { status: 403 }
      );
    }

    const summary = await patientHealthSummaryService.generateSummary(requestedPatientId, auth);
    return NextResponse.json({ success: true, summary });
  } catch (err: any) {
    if (err instanceof SecurityError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to generate patient health summary.' }, { status: 500 });
  }
}
