// MedFlow AI CRM — Doctor Dashboard API
import { NextRequest, NextResponse } from 'next/server';
import { dataProjectionService, resolveServerAuth, SecurityError } from '../../../../lib/services/dataProjectionService';

export async function GET(req: NextRequest) {
  try {
    const auth = resolveServerAuth(req.headers);
    const doctorId = auth.doctorId || 'DOC-001';
    const hospitalId = auth.hospitalId || 'hospital_001';

    const data = dataProjectionService.getDoctorDashboardData(doctorId, hospitalId, auth);
    return NextResponse.json(data);
  } catch (err: any) {
    if (err instanceof SecurityError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to load doctor dashboard.' }, { status: 500 });
  }
}
