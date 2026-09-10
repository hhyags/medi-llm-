'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  NormalizedWebhookDelivery,
  DeliveryMetrics,
  DeliveryListResult,
  SarvamRawDeliveryStatus
} from '../../lib/types/sarvamDelivery';

export function AdminWebhookMonitor() {
  const [deliveries, setDeliveries] = useState<NormalizedWebhookDelivery[]>([]);
  const [metrics, setMetrics] = useState<DeliveryMetrics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isConfigured, setIsConfigured] = useState<boolean>(true);
  const [isMock, setIsMock] = useState<boolean>(false);
  const [campaignRef, setCampaignRef] = useState<string>('Default Campaign');

  // Filters & Pagination State
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [limit, setLimit] = useState<number>(50);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [cursors, setCursors] = useState<{ after: string | null; before: string | null }>({
    after: null,
    before: null
  });

  const fetchDeliveries = useCallback(
    async (cursorType?: 'after' | 'before', cursorValue?: string) => {
      setLoading(true);
      setError(null);

      try {
        const queryParams = new URLSearchParams();
        queryParams.set('limit', String(limit));
        if (statusFilter !== 'all') queryParams.set('status', statusFilter);
        if (startDate) queryParams.set('start_datetime', new Date(startDate).toISOString());
        if (endDate) queryParams.set('end_datetime', new Date(endDate).toISOString());

        if (cursorType === 'after' && cursorValue) {
          queryParams.set('after', cursorValue);
        } else if (cursorType === 'before' && cursorValue) {
          queryParams.set('before', cursorValue);
        }

        const res = await fetch(`/api/calling/webhook-deliveries?${queryParams.toString()}`, {
          headers: {
            'x-user-role': 'admin'
          }
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || 'Unable to retrieve calling delivery status.');
        }

        const json = await res.json();
        const data: DeliveryListResult = json.data;

        setDeliveries(data.items || []);
        setMetrics(data.metrics || null);
        setCursors(data.cursors || { after: null, before: null });
        setIsConfigured(data.isConfigured);
        setIsMock(data.isMock);
        setCampaignRef(data.campaignReference || 'Default Campaign');
      } catch (err: any) {
        setError(err.message || 'Unable to load webhook delivery monitoring data.');
      } finally {
        setLoading(false);
      }
    },
    [limit, statusFilter, startDate, endDate]
  );

  useEffect(() => {
    fetchDeliveries();
  }, [fetchDeliveries]);

  const getStatusBadge = (status: SarvamRawDeliveryStatus) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            ● Completed
          </span>
        );
      case 'running':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 animate-pulse">
            ◐ Running
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
            ✕ Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-6">
      {/* Header & Mode Badge */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Sarvam Campaign Webhook Delivery Monitor
            </h3>
            {isMock ? (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                Simulated / Mock Mode
              </span>
            ) : isConfigured ? (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                Live Delivery API Active
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">
                Sarvam integration is not configured.
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time delivery attempts, status reconciliation, and retry telemetry for {campaignRef}
          </p>
        </div>

        <button
          onClick={() => fetchDeliveries()}
          disabled={loading}
          className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 border border-indigo-200 dark:border-indigo-800 transition-colors"
        >
          {loading ? 'Refreshing...' : '↻ Refresh Deliveries'}
        </button>
      </div>

      {/* Operational Metrics Cards */}
      {metrics && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Attempts</span>
            <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{metrics.totalAttempts}</p>
          </div>
          <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-lg border border-emerald-200/60 dark:border-emerald-800/60">
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Completed</span>
            <p className="text-xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">{metrics.completedCount}</p>
          </div>
          <div className="p-3 bg-rose-50/50 dark:bg-rose-950/20 rounded-lg border border-rose-200/60 dark:border-rose-800/60">
            <span className="text-xs font-medium text-rose-600 dark:text-rose-400">Failed</span>
            <p className="text-xl font-bold text-rose-700 dark:text-rose-300 mt-1">{metrics.failedCount}</p>
          </div>
          <div className="p-3 bg-blue-50/50 dark:bg-blue-950/20 rounded-lg border border-blue-200/60 dark:border-blue-800/60">
            <span className="text-xs font-medium text-blue-600 dark:text-blue-400">Running</span>
            <p className="text-xl font-bold text-blue-700 dark:text-blue-300 mt-1">{metrics.runningCount}</p>
          </div>
          <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-lg border border-indigo-200/60 dark:border-indigo-800/60">
            <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">Success Rate</span>
            <p className="text-xl font-bold text-indigo-700 dark:text-indigo-300 mt-1">{metrics.successRate}%</p>
          </div>
          <div className="p-3 bg-amber-50/50 dark:bg-amber-950/20 rounded-lg border border-amber-200/60 dark:border-amber-800/60">
            <span className="text-xs font-medium text-amber-600 dark:text-amber-400">Failure Rate</span>
            <p className="text-xl font-bold text-amber-700 dark:text-amber-300 mt-1">{metrics.failureRate}%</p>
          </div>
          <div className="p-3 bg-purple-50/50 dark:bg-purple-950/20 rounded-lg border border-purple-200/60 dark:border-purple-800/60">
            <span className="text-xs font-medium text-purple-600 dark:text-purple-400">Avg Duration</span>
            <p className="text-xl font-bold text-purple-700 dark:text-purple-300 mt-1">{metrics.averageDurationMs}ms</p>
          </div>
        </div>
      )}

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-3 bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-lg border border-slate-200/80 dark:border-slate-700/80">
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-2.5 py-1 text-slate-800 dark:text-slate-200 focus:ring-1 focus:ring-indigo-500"
          >
            <option value="all">All</option>
            <option value="running">Running</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Limit:</label>
          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-2.5 py-1 text-slate-800 dark:text-slate-200 focus:ring-1 focus:ring-indigo-500"
          >
            <option value={10}>10</option>
            <option value={50}>50 (Default)</option>
            <option value={100}>100</option>
            <option value={250}>250 (Max)</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">From:</label>
          <input
            type="datetime-local"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-slate-800 dark:text-slate-200"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">To:</label>
          <input
            type="datetime-local"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-slate-800 dark:text-slate-200"
          />
        </div>

        {(startDate || endDate || statusFilter !== 'all') && (
          <button
            onClick={() => {
              setStartDate('');
              setEndDate('');
              setStatusFilter('all');
            }}
            className="text-xs text-rose-600 dark:text-rose-400 hover:underline ml-auto"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Error Notice */}
      {error && (
        <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-lg text-xs text-rose-700 dark:text-rose-300">
          ⚠️ {error}
        </div>
      )}

      {/* Deliveries Table */}
      <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-semibold">
            <tr>
              <th className="px-4 py-3">Attempt ID</th>
              <th className="px-4 py-3">Provider Status</th>
              <th className="px-4 py-3">MedFlow Status</th>
              <th className="px-4 py-3">Start Time</th>
              <th className="px-4 py-3">Completion Time</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3">Origin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  Loading webhook delivery attempts...
                </td>
              </tr>
            ) : deliveries.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No webhook delivery attempts found matching criteria.
                </td>
              </tr>
            ) : (
              deliveries.map((item) => (
                <tr key={item.attemptId} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="px-4 py-2.5 font-mono text-slate-900 dark:text-slate-100 font-medium">
                    {item.attemptId}
                  </td>
                  <td className="px-4 py-2.5">
                    {getStatusBadge(item.providerStatus)}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                      {item.internalStatus}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    {new Date(item.startTime).toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    {item.closeTime ? new Date(item.closeTime).toLocaleString() : '—'}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap font-mono text-slate-600 dark:text-slate-400">
                    {item.durationMs !== null ? `${item.durationMs}ms` : 'In progress'}
                  </td>
                  <td className="px-4 py-2.5">
                    {item.isSimulated ? (
                      <span className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400">
                        Simulated
                      </span>
                    ) : (
                      <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400">
                        Sarvam Live
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between pt-2">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Showing {deliveries.length} delivery attempts
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => cursors.before && fetchDeliveries('before', cursors.before)}
            disabled={!cursors.before || loading}
            className="px-3 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            ← Previous
          </button>
          <button
            onClick={() => cursors.after && fetchDeliveries('after', cursors.after)}
            disabled={!cursors.after || loading}
            className="px-3 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}
