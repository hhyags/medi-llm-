// MedFlow AI CRM — Patient Details Endpoint with Strict IDOR & Tenant Guards
import { NextRequest, NextResponse } from 'next/server';
import { dataProjectionService, resolveServerAuth, SecurityError } from '../../../../lib/services/dataProjectionService';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = resolveServerAuth(req.headers);
    const patientId = params.id;
    const hospitalId = auth.hospitalId || 'hospital_001';

    // 1. Patient role can ONLY request their own ID
    if (auth.role === 'patient' && auth.patientId && auth.patientId !== patientId) {
      return NextResponse.json({ error: 'Forbidden: Access to other patient records denied.' }, { status: 403 });
    }

    // 2. Doctor / Nurse / Admin view
    if (auth.role === 'doctor' || auth.role === 'admin') {
      const data = dataProjectionService.getDoctorPatientData(auth.doctorId || 'DOC-001', patientId, hospitalId, auth);
      return NextResponse.json(data);
    }

    // 3. Patient view
    const data = dataProjectionService.getPatientDashboardData(patientId, auth);
    return NextResponse.json(data);
  } catch (err: any) {
    if (err instanceof SecurityError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to load patient information.' }, { status: 500 });
  }
}
