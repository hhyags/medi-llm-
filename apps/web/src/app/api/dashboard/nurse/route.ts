// MedFlow AI CRM — Nurse Dashboard API
import { NextRequest, NextResponse } from 'next/server';
import { dataProjectionService, resolveServerAuth, SecurityError } from '../../../../lib/services/dataProjectionService';

export async function GET(req: NextRequest) {
  try {
    const auth = resolveServerAuth(req.headers);
    const nurseId = auth.nurseId || 'NUR-001';
    const hospitalId = auth.hospitalId || 'hospital_001';

    const data = dataProjectionService.getNurseDashboardData(nurseId, hospitalId, auth);
    return NextResponse.json(data);
  } catch (err: any) {
    if (err instanceof SecurityError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to load nurse dashboard.' }, { status: 500 });
  }
}
