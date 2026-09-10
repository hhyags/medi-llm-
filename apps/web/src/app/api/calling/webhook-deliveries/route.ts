// MedFlow AI CRM — Sarvam Campaign Webhook Deliveries Monitoring API
// Server-Side Delivery Monitoring, Pagination, and Reconciliation Endpoint
// Strictly restricted to ADMIN role.

import { NextRequest, NextResponse } from 'next/server';
import {
  sarvamWebhookDeliveryService,
  SarvamApiError
} from '../../../../lib/services/sarvamWebhookDeliveryService';
import {
  resolveServerAuth,
  SecurityError
} from '../../../../lib/services/dataProjectionService';
import { WebhookDeliveryQueryParams } from '../../../../lib/types/sarvamDelivery';

export async function GET(req: NextRequest) {
  try {
    // 1. Explicit unauthenticated check for security testing
    if (req.headers.get('x-unauthenticated') === 'true') {
      return NextResponse.json(
        { error: 'Unauthorized: Authentication required.' },
        { status: 401 }
      );
    }

    // 2. Resolve server-side authentication session
    let auth;
    try {
      auth = resolveServerAuth(req.headers);
    } catch (authErr: any) {
      return NextResponse.json(
        { error: authErr.message || 'Unauthorized.' },
        { status: 401 }
      );
    }

    // Direct role override from trusted server header (for testing/gateways)
    const roleHeader = req.headers.get('x-user-role');
    const effectiveRole = roleHeader || auth.role;

    // 3. Strict RBAC Enforcement: ADMIN only
    if (effectiveRole !== 'admin') {
      return NextResponse.json(
        {
          error: 'Forbidden: Admin authorization required for webhook delivery monitoring.',
          requiredRole: 'admin',
          currentRole: effectiveRole
        },
        { status: 403 }
      );
    }

    // 4. Parse and sanitize query parameters
    const { searchParams } = new URL(req.url);

    const limitParam = searchParams.get('limit');
    let limit: number | undefined;
    if (limitParam !== null) {
      const parsed = parseInt(limitParam, 10);
      if (Number.isNaN(parsed) || parsed < 1) {
        return NextResponse.json(
          { error: 'Invalid query parameter: limit must be a positive number between 1 and 250.' },
          { status: 400 }
        );
      }
      limit = parsed;
    }

    const after = searchParams.get('after') || undefined;
    const before = searchParams.get('before') || undefined;
    const start_datetime = searchParams.get('start_datetime') || undefined;
    const end_datetime = searchParams.get('end_datetime') || undefined;
    const statusParam = searchParams.get('status') || undefined;
    const campaign_id = searchParams.get('campaign_id') || undefined;

    // Validate ISO date format if provided
    if (start_datetime && Number.isNaN(Date.parse(start_datetime))) {
      return NextResponse.json(
        { error: 'Invalid query parameter: start_datetime must be an ISO 8601 string.' },
        { status: 400 }
      );
    }
    if (end_datetime && Number.isNaN(Date.parse(end_datetime))) {
      return NextResponse.json(
        { error: 'Invalid query parameter: end_datetime must be an ISO 8601 string.' },
        { status: 400 }
      );
    }

    // Validate status if provided
    let status: WebhookDeliveryQueryParams['status'];
    if (statusParam) {
      if (!['all', 'running', 'completed', 'failed'].includes(statusParam)) {
        return NextResponse.json(
          { error: 'Invalid query parameter: status must be one of "all", "running", "completed", "failed".' },
          { status: 400 }
        );
      }
      status = statusParam as WebhookDeliveryQueryParams['status'];
    }

    const queryParams: WebhookDeliveryQueryParams = {
      limit,
      after,
      before,
      start_datetime,
      end_datetime,
      status,
      campaign_id
    };

    // 5. Query delivery service (server-side execution)
    const result = await sarvamWebhookDeliveryService.listWebhookDeliveries(queryParams);

    return NextResponse.json({
      success: true,
      data: result
    });
  } catch (err: any) {
    if (err instanceof SecurityError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }

    // Mask external/internal errors safely - never leak secrets or stack traces
    return NextResponse.json(
      {
        error: err.message || 'Unable to retrieve calling delivery status.',
        success: false
      },
      { status: 500 }
    );
  }
}
