import { NextResponse } from 'next/server';
import { sarvamCallingService, SarvamWebhookPayload } from '../../../../lib/services/sarvamCallingService';
import { checkRateLimit } from '../../../../lib/rateLimit';
import { storageService } from '../../../../lib/services/storage';

// In-memory deduplication cache for idempotent webhook handling
const processedWebhooks = new Set<string>();

/**
 * POST /api/calling/webhook
 * Receives real-time call lifecycle events, dispositions, transcripts, and summaries from Sarvam AI
 */
export async function POST(request: Request) {
  try {
    // 1. Rate Limiting Protection (Max 120 webhook events per minute)
    const rateLimit = checkRateLimit(request, '/api/calling/webhook', { maxRequests: 120, windowMs: 60000 });
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { success: false, error: 'Webhook ingestion rate limit exceeded.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateLimit.resetSeconds),
            'X-RateLimit-Limit': String(rateLimit.limit),
            'X-RateLimit-Remaining': '0'
          }
        }
      );
    }

    // 2. Webhook Secret Authentication (If configured in production environment)
    const expectedSecret = process.env.SARVAM_WEBHOOK_SECRET;
    if (expectedSecret) {
      const secretHeader = request.headers.get('x-webhook-secret');
      const authHeader = request.headers.get('authorization');
      const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.substring(7).trim() : null;

      if (secretHeader !== expectedSecret && bearerToken !== expectedSecret) {
        console.warn('[WEBHOOK SECURITY] Unauthorized webhook attempt: secret signature invalid or missing.');
        return NextResponse.json(
          { success: false, error: 'Unauthorized: Invalid or missing webhook signature/secret.' },
          { status: 401 }
        );
      }
    }

    // 3. Payload Parsing & Ingestion
    const payload: SarvamWebhookPayload = await request.json().catch(() => null);
    if (!payload || typeof payload !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON payload in webhook request.' },
        { status: 400 }
      );
    }

    console.log('[Sarvam AI Webhook Received]:', JSON.stringify(payload, null, 2));

    const callId = payload.call_id || payload.outbound_id || `CALL-${Date.now()}`;
    const disposition = payload.call_disposition || 'completed';
    const dedupeKey = `${callId}:${disposition}:${payload.status || ''}`;

    // 4. Idempotency Protection: Multi-instance & serverless restart resilient
    // L1: In-memory LRU set for ultra-fast intra-process deduplication
    // L2: Persistent storage layer for cross-instance and cold-restart deduplication
    if (processedWebhooks.has(dedupeKey) || storageService.isWebhookEventProcessed(dedupeKey)) {
      processedWebhooks.add(dedupeKey);
      return NextResponse.json({
        success: true,
        idempotent: true,
        message: 'Duplicate webhook event received and processed idempotently.',
        call_disposition: disposition,
        call_summary: payload.call_summary
      });
    }

    processedWebhooks.add(dedupeKey);
    storageService.markWebhookEventProcessed(dedupeKey);
    if (processedWebhooks.size > 1000) {
      const first = processedWebhooks.values().next().value;
      if (first) processedWebhooks.delete(first);
    }

    // 5. Server-Side Tenant Cross-Verification (Anti-IDOR & Tenant Isolation)
    const requestedHospitalId = payload.metadata?.hospital_id;
    const appointmentId = payload.metadata?.appointment_id;

    let authoritativeHospitalId = requestedHospitalId || 'hospital_001';

    if (appointmentId) {
      // Authoritative server-side lookup across appointments
      const realApt = storageService.findAppointmentAcrossHospitals(appointmentId);
      if (realApt) {
        // Prevent hospitalId-swap attacks: client cannot claim hospital A while referencing hospital B appointment
        if (requestedHospitalId && requestedHospitalId !== realApt.hospitalId) {
          console.warn(`[WEBHOOK SECURITY] Tenant isolation violation: requested hospital ${requestedHospitalId} does not own appointment ${appointmentId} (${realApt.hospitalId})`);
          return NextResponse.json(
            { success: false, error: 'Tenant isolation violation: appointment does not belong to specified hospital.' },
            { status: 403 }
          );
        }
        authoritativeHospitalId = realApt.hospitalId;
      }
    }

    // 6. Transform payload into MedFlow CallRecord structure
    const transformed = sarvamCallingService.transformWebhookToCallRecord(payload, authoritativeHospitalId);

    // 7. Apply CRM updates if appointmentId is present
    if (appointmentId) {
      const apt = storageService.getAppointmentById(authoritativeHospitalId, appointmentId);
      if (apt) {
        if (transformed.suggestedAppointmentStatus === 'confirmed') {
          if (apt.status !== 'confirmed') {
            storageService.updateAppointmentStatus(authoritativeHospitalId, apt.id, 'confirmed');
          }
          storageService.updateAppointmentAICallStatus(authoritativeHospitalId, apt.id, 'completed', callId);
        } else if (transformed.suggestedAppointmentStatus === 'cancelled') {
          if (apt.status !== 'cancelled') {
            storageService.updateAppointmentStatus(
              authoritativeHospitalId,
              apt.id,
              'cancelled',
              payload.cancellation_reason || payload.call_summary || 'Cancelled via AI Voice Calling Agent'
            );
          }
          storageService.updateAppointmentAICallStatus(authoritativeHospitalId, apt.id, 'completed', callId);
        } else if (transformed.callRecord.outcome === 'rescheduled') {
          const newSlot = payload.confirmed_slot || payload.agent_variables?.confirmed_slot;
          if (newSlot) {
            const parts = newSlot.trim().split(/\s+/);
            const datePart = parts[0] || apt.date;
            const timePart = parts.slice(1).join(' ') || apt.time;
            storageService.rescheduleAppointment(authoritativeHospitalId, apt.id, datePart, timePart);
          }
          storageService.updateAppointmentAICallStatus(authoritativeHospitalId, apt.id, 'completed', callId);
        } else if (transformed.callRecord.outcome === 'unanswered' || transformed.callRecord.outcome === 'no_answer') {
          storageService.updateAppointmentAICallStatus(authoritativeHospitalId, apt.id, 'no_answer', callId);
          storageService.logAudit(
            authoritativeHospitalId,
            'AI_CALL_NO_ANSWER',
            'call',
            callId,
            `AI confirmation call was unanswered by patient for appointment ${apt.id}`
          );
        }
      }
    }

    // 8. Record Call in Storage (automatically triggers audit logs and notifications)
    storageService.recordAICall(authoritativeHospitalId, transformed.callRecord);

    return NextResponse.json({
      success: true,
      message: 'Sarvam AI Webhook processed successfully.',
      call_disposition: payload.call_disposition || 'completed',
      call_summary: payload.call_summary,
      processed_record: transformed
    });
  } catch (error: any) {
    console.error('[API /api/calling/webhook] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Error processing webhook payload.' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/calling/webhook
 * Webhook health check endpoint
 */
export async function GET() {
  return NextResponse.json({
    status: 'online',
    endpoint: '/api/calling/webhook',
    service: 'MedFlow AI CRM — Sarvam Webhook Ingestion Engine',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
}
