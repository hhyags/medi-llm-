// MedFlow AI CRM — Real-Time Simulation Event Stream (Server-Sent Events)
import { NextRequest } from 'next/server';
import { globalSimulationEngine } from '../../../../lib/simulation/simulationEngine';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Send initial status
      const initialStatus = globalSimulationEngine.getStatusInfo();
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'status', data: initialStatus })}\n\n`));

      // Subscribe to new simulation events
      const unsubscribe = globalSimulationEngine.subscribe((event) => {
        try {
          const payload = JSON.stringify({ type: 'event', data: event });
          controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
        } catch {
          // stream closed
        }
      });

      // Periodic tick interval (every 2 seconds)
      const interval = setInterval(() => {
        try {
          const newEvents = globalSimulationEngine.step();
          const status = globalSimulationEngine.getStatusInfo();
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'tick', status, newEvents })}\n\n`));
        } catch {
          clearInterval(interval);
          unsubscribe();
        }
      }, 2000);

      req.signal.addEventListener('abort', () => {
        clearInterval(interval);
        unsubscribe();
      });
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive'
    }
  });
}
