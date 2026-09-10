// MedFlow AI CRM — Patient Clinical Timeline API
import { NextRequest, NextResponse } from 'next/server';
import { dataProjectionService, resolveServerAuth, SecurityError } from '../../../../../lib/services/dataProjectionService';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = resolveServerAuth(req.headers);
    const patientId = params.id;
    const hospitalId = auth.hospitalId || 'hospital_001';

    if (auth.role === 'patient' && auth.patientId && auth.patientId !== patientId) {
      return NextResponse.json({ error: 'Forbidden: Access to other patient records denied.' }, { status: 403 });
    }

    const data = dataProjectionService.getDoctorPatientData(auth.doctorId || 'DOC-001', patientId, hospitalId, auth);

    // Build chronological timeline events
    const timeline: any[] = [];

    (data.encounters || []).forEach((e: any) => {
      timeline.push({
        date: e.start,
        type: 'ENCOUNTER',
        title: `Visit: ${e.encounterClass || 'Checkup'}`,
        description: e.description,
        reason: e.reason
      });
    });

    (data.procedures || []).forEach((p: any) => {
      timeline.push({
        date: p.date,
        type: 'PROCEDURE',
        title: `Procedure: ${p.description}`,
        description: p.reason
      });
    });

    (data.observations || []).forEach((o: any) => {
      timeline.push({
        date: o.date,
        type: 'OBSERVATION',
        title: o.description,
        value: `${o.value} ${o.units || ''}`.trim()
      });
    });

    timeline.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    return NextResponse.json({
      patientId,
      name: data.name,
      timeline: timeline.slice(0, 50)
    });
  } catch (err: any) {
    if (err instanceof SecurityError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to load timeline.' }, { status: 500 });
  }
}
