import { hostname } from 'node:os';
import { PostgresAnalysisJobQueue } from '@prospectai/analysis';
import { AppError, createLogger } from '@prospectai/shared';
import { processJob } from './process-job';

const logger = createLogger('analysis-drain');

export interface DrainAnalysisQueueOptions {
  /** Label written to the job lease so logs show which runtime processed it. */
  workerId?: string;
  /** Stop after this many jobs, even if more are waiting. */
  maxJobs?: number;
  /** Do not claim a new job after this many milliseconds. A claimed job always runs to completion. */
  claimWindowMs?: number;
  /** Leases older than this are treated as abandoned and put back in the queue. */
  lockTimeoutMs?: number;
  queue?: PostgresAnalysisJobQueue;
}

export interface DrainAnalysisQueueResult {
  processed: number;
  recovered: number;
}

/**
 * Claims and processes queued analysis jobs inside the current process, then returns.
 *
 * This is the same claim/lease/fencing path the dedicated worker uses, so running it alongside a
 * worker is safe: `FOR UPDATE SKIP LOCKED` hands each job to exactly one runner. It exists for
 * hosts such as Vercel that cannot keep a long-lived worker process running.
 */
export async function drainAnalysisQueue(
  options: DrainAnalysisQueueOptions = {},
): Promise<DrainAnalysisQueueResult> {
  const queue = options.queue ?? new PostgresAnalysisJobQueue();
  const workerId = options.workerId ?? `inline-${hostname()}-${process.pid}`;
  const maxJobs = Math.max(1, options.maxJobs ?? 1);
  const claimWindowMs = Math.max(0, options.claimWindowMs ?? 60_000);
  const lockTimeoutMs = Math.max(10_000, options.lockTimeoutMs ?? 300_000);
  const startedAt = Date.now();
  const recovered = await queue.recoverAbandonedJobs(new Date(Date.now() - lockTimeoutMs));
  if (recovered > 0)
    logger.warn('abandoned_jobs_recovered', { workerId, recoveredJobs: recovered });
  let processed = 0;
  while (processed < maxJobs && Date.now() - startedAt <= claimWindowMs) {
    const job = await queue.claimNext(workerId);
    if (!job) break;
    logger.info('inline_job_claimed', { workerId, jobId: job.id, attempt: job.attempt });
    await processJob(queue, job, Math.max(1_000, Math.floor(lockTimeoutMs / 3)));
    processed += 1;
  }
  return { processed, recovered };
}

export function describeDrainError(error: unknown) {
  return error instanceof AppError ? error.code : error instanceof Error ? error.name : 'unknown';
}
