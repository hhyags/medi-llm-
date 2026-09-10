// MedFlow AI CRM — Patient Me Endpoint (Strict Authenticated Identity Ownership)
import { NextRequest, NextResponse } from 'next/server';
import { dataProjectionService, resolveServerAuth, SecurityError } from '../../../../lib/services/dataProjectionService';

export async function GET(req: NextRequest) {
  try {
    const auth = resolveServerAuth(req.headers);
    if (auth.role !== 'patient' && auth.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Patient portal access only.' }, { status: 403 });
    }

    const patientId = auth.patientId || 'PAT-001';
    const data = dataProjectionService.getPatientDashboardData(patientId, auth);
    return NextResponse.json(data);
  } catch (err: any) {
    if (err instanceof SecurityError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to load your patient profile.' }, { status: 500 });
  }
}
