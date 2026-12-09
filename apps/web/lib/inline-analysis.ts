import { after } from 'next/server';
import {
  describeDrainError,
  drainAnalysisQueue,
  runMaintenance,
} from '@prospectai/analysis-runner';
import { createLogger } from '@prospectai/shared';

const logger = createLogger('inline-analysis');
const MAINTENANCE_INTERVAL_MS = 60 * 60_000;
let lastMaintenanceAt = 0;

/**
 * Whether the web app should process analysis jobs itself.
 *
 * Production on Vercel has no long-lived worker process, so without this every analysis stays
 * "Queued" forever. `ANALYSIS_INLINE_WORKER`:
 *   - `auto` (default): on when running on Vercel, off elsewhere (local dev uses `pnpm dev:worker`).
 *   - `true` / `false`: force it on or off. Turn it off once a dedicated worker is deployed.
 */
export function inlineAnalysisEnabled(env: Record<string, string | undefined> = process.env) {
  const setting = (env.ANALYSIS_INLINE_WORKER ?? 'auto').trim().toLowerCase();
  if (['1', 'true', 'on', 'yes'].includes(setting)) return true;
  if (['0', 'false', 'off', 'no'].includes(setting)) return false;
  return Boolean(env.VERCEL);
}

/**
 * Runs queued analysis jobs after the response has been sent, within this request's function
 * lifetime. Safe to call often: the queue's SKIP LOCKED claim gives each job to one runner, and a
 * call that finds nothing to claim returns immediately.
 */
export function scheduleInlineAnalysis(reason: 'enqueued' | 'poll') {
  if (!inlineAnalysisEnabled()) return false;
  after(async () => {
    try {
      const result = await drainAnalysisQueue({
        workerId: `inline-${process.env.VERCEL_REGION ?? 'web'}-${process.pid}`,
        maxJobs: 2,
        claimWindowMs: 60_000,
      });
      if (result.processed > 0 || result.recovered > 0)
        logger.info('inline_analysis_drained', { reason, ...result });
    } catch (error) {
      logger.error('inline_analysis_failed', { reason, error: describeDrainError(error) });
    }
    // Expiry and raw-content removal normally run in the worker. Without one, run the same pass
    // here, at most hourly per instance.
    if (Date.now() - lastMaintenanceAt < MAINTENANCE_INTERVAL_MS) return;
    lastMaintenanceAt = Date.now();
    try {
      await runMaintenance();
    } catch (error) {
      logger.error('maintenance_failed', { error: describeDrainError(error) });
    }
  });
  return true;
}
