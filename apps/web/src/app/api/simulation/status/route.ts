// MedFlow AI CRM — Simulation Status API
import { NextRequest, NextResponse } from 'next/server';
import { globalSimulationEngine } from '../../../../lib/simulation/simulationEngine';
import { resolveServerAuth } from '../../../../lib/services/dataProjectionService';

export async function GET(req: NextRequest) {
  try {
    // Tick engine to advance current simulated time
    globalSimulationEngine.step();
    const statusInfo = globalSimulationEngine.getStatusInfo();
    return NextResponse.json(statusInfo);
  } catch (err: any) {
    return NextResponse.json({ error: 'Unable to get simulation status.' }, { status: 500 });
  }
}
