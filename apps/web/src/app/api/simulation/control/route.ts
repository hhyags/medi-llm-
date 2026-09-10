// MedFlow AI CRM — Admin Simulation Control API
// Strict Authorization: ADMIN ONLY. Any attempt by Patient, Nurse, or Doctor returns 403.

import { NextRequest, NextResponse } from 'next/server';
import { globalSimulationEngine } from '../../../../lib/simulation/simulationEngine';
import { resolveServerAuth, SecurityError } from '../../../../lib/services/dataProjectionService';

export async function POST(req: NextRequest) {
  try {
    const auth = resolveServerAuth(req.headers);

    // Guard: Only ADMIN can control the simulation
    if (auth.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Only administrators can control the healthcare simulation.' },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const action = body.action as 'start' | 'pause' | 'resume' | 'reset' | 'speed';
    const speed = body.speed ? Number(body.speed) : undefined;

    switch (action) {
      case 'start':
      case 'resume':
        globalSimulationEngine.resume();
        break;
      case 'pause':
        globalSimulationEngine.pause();
        break;
      case 'reset':
        globalSimulationEngine.reset();
        break;
      case 'speed':
        if (speed && !isNaN(speed)) {
          globalSimulationEngine.setSpeed(speed);
        }
        break;
      default:
        return NextResponse.json({ error: 'Invalid simulation control action.' }, { status: 400 });
    }

    const updatedStatus = globalSimulationEngine.getStatusInfo();
    return NextResponse.json({ success: true, status: updatedStatus });
  } catch (err: any) {
    if (err instanceof SecurityError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Failed to execute simulation control.' }, { status: 500 });
  }
}
