/**
 * Sarvam Campaign Webhook Delivery Monitoring Types
 *
 * Distinct data concepts:
 * 1. Call Record: What happened with actual patient call.
 * 2. Webhook Event: What Sarvam sent to MedFlow.
 * 3. Webhook Delivery Attempt: Whether Sarvam successfully delivered the webhook.
 */

export type SarvamRawDeliveryStatus = 'running' | 'completed' | 'failed';

export interface SarvamDeliveryItem {
  attempt_id: string;
  status: SarvamRawDeliveryStatus;
  start_time: string;
  close_time: string | null;
}

export interface SarvamDeliveryListResponse {
  items: SarvamDeliveryItem[];
  limit: number;
  cursors: {
    after: string | null;
    before: string | null;
  };
}

export type MedFlowDeliveryStatus =
  | 'DELIVERY_RUNNING'
  | 'DELIVERY_COMPLETED'
  | 'DELIVERY_FAILED';

export interface NormalizedWebhookDelivery {
  attemptId: string;
  provider: 'sarvam';
  providerStatus: SarvamRawDeliveryStatus;
  internalStatus: MedFlowDeliveryStatus;
  startTime: string;
  closeTime: string | null;
  durationMs: number | null;
  isSimulated?: boolean;
}

export interface WebhookDeliveryQueryParams {
  limit?: number;
  after?: string;
  before?: string;
  start_datetime?: string;
  end_datetime?: string;
  status?: SarvamRawDeliveryStatus | 'all';
  campaign_id?: string;
}

export interface DeliveryMetrics {
  totalAttempts: number;
  completedCount: number;
  failedCount: number;
  runningCount: number;
  successRate: number; // percentage 0 - 100
  failureRate: number; // percentage 0 - 100
  averageDurationMs: number;
}

export interface DeliveryListResult {
  items: NormalizedWebhookDelivery[];
  limit: number;
  cursors: {
    after: string | null;
    before: string | null;
  };
  metrics: DeliveryMetrics;
  isConfigured: boolean;
  isMock: boolean;
  campaignReference: string;
}

/**
 * Maps raw Sarvam delivery status to MedFlow operational status
 * while strictly preserving original provider status.
 */
export function normalizeSarvamDeliveryStatus(
  status: SarvamRawDeliveryStatus
): MedFlowDeliveryStatus {
  switch (status) {
    case 'running':
      return 'DELIVERY_RUNNING';
    case 'completed':
      return 'DELIVERY_COMPLETED';
    case 'failed':
      return 'DELIVERY_FAILED';
    default:
      return 'DELIVERY_FAILED';
  }
}
