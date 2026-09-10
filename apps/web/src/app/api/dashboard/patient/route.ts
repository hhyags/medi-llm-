// MedFlow AI CRM — Patient Dashboard API
import { NextRequest, NextResponse } from 'next/server';
import { dataProjectionService, resolveServerAuth, SecurityError } from '../../../../lib/services/dataProjectionService';

export async function GET(req: NextRequest) {
  try {
    const auth = resolveServerAuth(req.headers);
    const targetPatientId = req.nextUrl.searchParams.get('patientId') || auth.patientId || 'PAT-001';

    const data = dataProjectionService.getPatientDashboardData(targetPatientId, auth);
    return NextResponse.json(data);
  } catch (err: any) {
    if (err instanceof SecurityError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to load patient information.' }, { status: 500 });
  }
}
