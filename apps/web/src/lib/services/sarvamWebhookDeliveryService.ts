/**
 * Sarvam Webhook Delivery Monitoring Service
 *
 * Encapsulates communication with Sarvam's Campaign Webhook Delivery API:
 * GET /api/scheduling/v1/orgs/:org_id/workspaces/:workspace_id/campaigns/:campaign_id/webhooks
 *
 * Guarantees:
 * - Server-side only execution (zero credentials sent to client)
 * - Safe status normalization
 * - SARVAM_MODE=mock support
 * - Unconfigured fallback (no crash if credentials absent)
 * - Safe error masking (never leak raw headers or internal tokens)
 */

import {
  SarvamDeliveryItem,
  SarvamDeliveryListResponse,
  NormalizedWebhookDelivery,
  WebhookDeliveryQueryParams,
  DeliveryMetrics,
  DeliveryListResult,
  normalizeSarvamDeliveryStatus,
  SarvamRawDeliveryStatus
} from '../types/sarvamDelivery';

export interface SarvamDeliveryServiceConfig {
  apiKey?: string;
  orgId?: string;
  workspaceId?: string;
  campaignId?: string;
  baseUrl?: string;
  timeoutMs?: number;
  mode?: 'live' | 'mock';
}

export class SarvamWebhookDeliveryService {
  private config: Required<Omit<SarvamDeliveryServiceConfig, 'apiKey' | 'campaignId'>> & {
    apiKey: string;
    campaignId: string;
  };

  constructor(customConfig?: SarvamDeliveryServiceConfig) {
    this.config = {
      apiKey: customConfig?.apiKey ?? process.env.SARVAM_API_KEY ?? '',
      orgId: customConfig?.orgId ?? process.env.SARVAM_ORG_ID ?? '',
      workspaceId: customConfig?.workspaceId ?? process.env.SARVAM_WORKSPACE_ID ?? '',
      campaignId:
        customConfig?.campaignId ??
        process.env.SARVAM_CAMPAIGN_ID ??
        process.env.SARVAM_APP_ID ??
        'cmp_default_outbound',
      baseUrl: customConfig?.baseUrl ?? 'https://api.sarvam.ai',
      timeoutMs: customConfig?.timeoutMs ?? 8000,
      mode: customConfig?.mode ?? (process.env.SARVAM_MODE === 'mock' ? 'mock' : 'live')
    };
  }

  /**
   * Whether the service has sufficient configuration to attempt live calls.
   */
  public isConfigured(): boolean {
    return Boolean(
      this.config.apiKey &&
      this.config.orgId &&
      this.config.workspaceId
    );
  }

  public isMockMode(): boolean {
    return (
      this.config.mode === 'mock' ||
      process.env.SARVAM_MODE === 'mock' ||
      !this.isConfigured()
    );
  }

  /**
   * Main listing method with validation, query handling, normalization, and metrics.
   */
  public async listWebhookDeliveries(
    params: WebhookDeliveryQueryParams = {}
  ): Promise<DeliveryListResult> {
    // 1. Sanitize & clamp limit (1 - 250, default 50)
    let limit = 50;
    if (params.limit !== undefined) {
      if (typeof params.limit === 'number' && !Number.isNaN(params.limit)) {
        limit = Math.max(1, Math.min(250, Math.floor(params.limit)));
      }
    }

    const campaignReference = this.config.campaignId
      ? `Campaign #${this.config.campaignId.slice(0, 12)}`
      : 'Campaign (Default)';

    // 2. Mock mode or missing credentials fallback
    if (this.isMockMode()) {
      return this.generateMockDeliveries({ ...params, limit }, campaignReference);
    }

    // 3. Live API Execution
    try {
      const liveData = await this.fetchSarvamDeliveries({ ...params, limit });
      const normalizedItems = liveData.items.map((item) => this.normalizeItem(item, false));
      const metrics = this.computeMetrics(normalizedItems);

      return {
        items: normalizedItems,
        limit: liveData.limit,
        cursors: liveData.cursors,
        metrics,
        isConfigured: true,
        isMock: false,
        campaignReference
      };
    } catch (err: any) {
      // If live call fails with an HTTP error or network timeout, handle safely
      const safeError = this.sanitizeError(err);
      throw safeError;
    }
  }

  /**
   * Get single delivery attempt status by ID.
   */
  public async getWebhookDeliveryStatus(
    attemptId: string
  ): Promise<NormalizedWebhookDelivery | null> {
    if (!attemptId || typeof attemptId !== 'string') {
      throw new Error('Invalid attempt ID provided.');
    }

    // Query recent deliveries and search for attemptId
    const result = await this.listWebhookDeliveries({ limit: 100 });
    const match = result.items.find((i) => i.attemptId === attemptId);
    return match || null;
  }

  /**
   * Fetch deliveries using cursor pagination.
   */
  public async paginateWebhookDeliveries(
    direction: 'next' | 'previous',
    cursor: string,
    options: Omit<WebhookDeliveryQueryParams, 'after' | 'before'> = {}
  ): Promise<DeliveryListResult> {
    if (!cursor || typeof cursor !== 'string') {
      throw new Error('A valid pagination cursor is required.');
    }

    if (direction === 'next') {
      return this.listWebhookDeliveries({ ...options, after: cursor });
    } else {
      return this.listWebhookDeliveries({ ...options, before: cursor });
    }
  }

  /**
   * Reconcile Sarvam Delivery status with MedFlow Call Status.
   * NOTE: Webhook delivery status is separate from call record and appointment clinical status.
   */
  public reconcileDeliveryWithCall(
    deliveryStatus: SarvamRawDeliveryStatus,
    currentCallStatus: string
  ): {
    reconciledCallStatus: string;
    actionTaken: string;
    shouldMutateAppointment: boolean;
  } {
    switch (deliveryStatus) {
      case 'running':
        return {
          reconciledCallStatus: 'CALL_IN_PROGRESS',
          actionTaken: 'Awaiting webhook delivery from Sarvam',
          shouldMutateAppointment: false
        };
      case 'completed':
        return {
          reconciledCallStatus: currentCallStatus === 'CALL_PENDING' ? 'CALL_COMPLETED' : currentCallStatus,
          actionTaken: 'Webhook delivered to MedFlow; awaiting or processed by webhook handler',
          shouldMutateAppointment: false // Appointment status is mutated ONLY by validated webhook payload, not mere delivery transport
        };
      case 'failed':
        return {
          reconciledCallStatus: 'CALL_DELIVERY_FAILED',
          actionTaken: 'Sarvam webhook delivery failed; marked for delivery retry / ops attention',
          shouldMutateAppointment: false
        };
      default:
        return {
          reconciledCallStatus: currentCallStatus,
          actionTaken: 'No status change',
          shouldMutateAppointment: false
        };
    }
  }

  /**
   * Safe operational metrics computation.
   */
  public computeMetrics(items: NormalizedWebhookDelivery[]): DeliveryMetrics {
    const total = items.length;
    if (total === 0) {
      return {
        totalAttempts: 0,
        completedCount: 0,
        failedCount: 0,
        runningCount: 0,
        successRate: 100,
        failureRate: 0,
        averageDurationMs: 0
      };
    }

    let completed = 0;
    let failed = 0;
    let running = 0;
    let totalDurationMs = 0;
    let durationCount = 0;

    for (const item of items) {
      if (item.providerStatus === 'completed') completed++;
      else if (item.providerStatus === 'failed') failed++;
      else if (item.providerStatus === 'running') running++;

      if (typeof item.durationMs === 'number' && item.durationMs >= 0) {
        totalDurationMs += item.durationMs;
        durationCount++;
      }
    }

    const successRate = total > 0 ? Math.round((completed / total) * 1000) / 10 : 0;
    const failureRate = total > 0 ? Math.round((failed / total) * 1000) / 10 : 0;
    const averageDurationMs = durationCount > 0 ? Math.round(totalDurationMs / durationCount) : 0;

    return {
      totalAttempts: total,
      completedCount: completed,
      failedCount: failed,
      runningCount: running,
      successRate,
      failureRate,
      averageDurationMs
    };
  }

  /**
   * Normalizes raw delivery item into MedFlow model.
   */
  private normalizeItem(
    raw: SarvamDeliveryItem,
    isSimulated: boolean = false
  ): NormalizedWebhookDelivery {
    const startTimeMs = new Date(raw.start_time).getTime();
    const closeTimeMs = raw.close_time ? new Date(raw.close_time).getTime() : null;
    const durationMs = closeTimeMs && !Number.isNaN(closeTimeMs) && !Number.isNaN(startTimeMs)
      ? Math.max(0, closeTimeMs - startTimeMs)
      : null;

    return {
      attemptId: raw.attempt_id,
      provider: 'sarvam',
      providerStatus: raw.status,
      internalStatus: normalizeSarvamDeliveryStatus(raw.status),
      startTime: raw.start_time,
      closeTime: raw.close_time,
      durationMs,
      isSimulated
    };
  }

  /**
   * Live HTTP fetch from Sarvam.
   */
  private async fetchSarvamDeliveries(
    params: WebhookDeliveryQueryParams
  ): Promise<SarvamDeliveryListResponse> {
    const url = new URL(
      `${this.config.baseUrl}/api/scheduling/v1/orgs/${encodeURIComponent(
        this.config.orgId
      )}/workspaces/${encodeURIComponent(
        this.config.workspaceId
      )}/campaigns/${encodeURIComponent(this.config.campaignId)}/webhooks`
    );

    if (params.limit) url.searchParams.set('limit', String(params.limit));
    if (params.after) url.searchParams.set('after', params.after);
    if (params.before) url.searchParams.set('before', params.before);
    if (params.start_datetime) url.searchParams.set('start_datetime', params.start_datetime);
    if (params.end_datetime) url.searchParams.set('end_datetime', params.end_datetime);
    if (params.status && params.status !== 'all') {
      url.searchParams.set('status', params.status);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);

    try {
      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'api-subscription-key': this.config.apiKey,
          Accept: 'application/json'
        },
        signal: controller.signal
      });

      if (!response.ok) {
        const errorBody = await response.text().catch(() => '');
        throw new SarvamApiError(
          response.status,
          `Sarvam API error (${response.status})`,
          errorBody
        );
      }

      const data = (await response.json()) as SarvamDeliveryListResponse;
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Deterministic mock generator for local development or SARVAM_MODE=mock.
   */
  private generateMockDeliveries(
    params: WebhookDeliveryQueryParams,
    campaignReference: string
  ): DeliveryListResult {
    const baseEpoch = new Date('2026-09-08T12:00:00.000Z').getTime();
    const mockItems: SarvamDeliveryItem[] = [];

    // Generate 12 deterministic mock attempts with realistic durations and statuses
    const statuses: SarvamRawDeliveryStatus[] = [
      'completed',
      'completed',
      'completed',
      'failed',
      'completed',
      'running',
      'completed',
      'failed',
      'completed',
      'completed',
      'completed',
      'running'
    ];

    for (let i = 0; i < 12; i++) {
      const itemStart = new Date(baseEpoch - i * 15 * 60 * 1000).toISOString();
      const status = statuses[i];
      let itemClose: string | null = null;
      if (status === 'completed') {
        itemClose = new Date(baseEpoch - i * 15 * 60 * 1000 + 420).toISOString();
      } else if (status === 'failed') {
        itemClose = new Date(baseEpoch - i * 15 * 60 * 1000 + 3100).toISOString();
      }

      mockItems.push({
        attempt_id: `att_mock_sarvam_${1000 + i}`,
        status,
        start_time: itemStart,
        close_time: itemClose
      });
    }

    // Filter by status if specified
    let filtered = mockItems;
    if (params.status && params.status !== 'all') {
      filtered = filtered.filter((i) => i.status === params.status);
    }

    // Filter by date if specified
    if (params.start_datetime) {
      const lower = new Date(params.start_datetime).getTime();
      if (!Number.isNaN(lower)) {
        filtered = filtered.filter((i) => new Date(i.start_time).getTime() >= lower);
      }
    }
    if (params.end_datetime) {
      const upper = new Date(params.end_datetime).getTime();
      if (!Number.isNaN(upper)) {
        filtered = filtered.filter((i) => new Date(i.start_time).getTime() <= upper);
      }
    }

    // Cursor navigation simulation
    const limit = params.limit ?? 50;
    let startIndex = 0;

    if (params.after) {
      const cursorIdx = filtered.findIndex((i) => i.attempt_id === params.after);
      if (cursorIdx >= 0) {
        startIndex = cursorIdx + 1;
      }
    } else if (params.before) {
      const cursorIdx = filtered.findIndex((i) => i.attempt_id === params.before);
      if (cursorIdx > 0) {
        startIndex = Math.max(0, cursorIdx - limit);
      }
    }

    const paged = filtered.slice(startIndex, startIndex + limit);
    const hasMoreAfter = startIndex + limit < filtered.length;
    const hasMoreBefore = startIndex > 0;

    const normalizedItems = paged.map((item) => this.normalizeItem(item, true));
    const metrics = this.computeMetrics(normalizedItems);

    return {
      items: normalizedItems,
      limit,
      cursors: {
        after: hasMoreAfter && paged.length > 0 ? paged[paged.length - 1].attempt_id : null,
        before: hasMoreBefore && paged.length > 0 ? paged[0].attempt_id : null
      },
      metrics,
      isConfigured: this.isConfigured(),
      isMock: true,
      campaignReference
    };
  }

  /**
   * Sanitizes all errors to ensure credentials, tokens, and internal headers are never exposed.
   */
  private sanitizeError(err: any): Error {
    if (err.name === 'AbortError') {
      return new Error('Sarvam API request timed out after 8000ms.');
    }

    if (err instanceof SarvamApiError) {
      switch (err.statusCode) {
        case 401:
          return new Error('Sarvam API authentication failed. Please verify provider credentials.');
        case 403:
          return new Error('Access to Sarvam campaign webhook deliveries is forbidden.');
        case 404:
          return new Error('The specified Sarvam organization, workspace, or campaign was not found.');
        case 422:
          return new Error('Invalid query parameters provided to Sarvam delivery API.');
        case 429:
          return new Error('Sarvam API rate limit exceeded. Please retry shortly.');
        case 500:
        case 502:
        case 503:
        case 504:
          return new Error('Sarvam delivery monitoring service is temporarily unavailable.');
        default:
          return new Error(`Sarvam delivery monitoring returned unexpected status (${err.statusCode}).`);
      }
    }

    return new Error('Unable to retrieve calling delivery status.');
  }
}

export class SarvamApiError extends Error {
  public readonly statusCode: number;
  public readonly rawBody?: string;

  constructor(
    statusCode: number,
    message: string,
    rawBody?: string
  ) {
    super(message);
    this.name = 'SarvamApiError';
    this.statusCode = statusCode;
    this.rawBody = rawBody;
  }
}

// Export singleton instance with default environment configuration
export const sarvamWebhookDeliveryService = new SarvamWebhookDeliveryService();
