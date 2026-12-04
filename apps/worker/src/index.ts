import { hostname } from 'node:os';
import { PostgresAnalysisJobQueue } from '@prospectai/analysis';
import { processJob } from '@prospectai/analysis-runner';
import { loadWorkerEnvironment } from '@prospectai/config';
import { AppError, createLogger } from '@prospectai/shared';
import { runMaintenance } from './maintenance';

// The job pipeline lives in @prospectai/analysis-runner so the web app can run it inline on hosts
// without a long-lived worker. Re-exported here for existing callers and tests.
export { processJob };

const logger = createLogger('analysis-worker');

function wait(milliseconds: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    if (signal.aborted) return resolve();
    const timer = setTimeout(resolve, milliseconds);
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });
}

export async function startWorker() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required to start the worker.');
  const environment = loadWorkerEnvironment();
  const workerId = environment.WORKER_ID ?? `${hostname()}-${process.pid}`;
  const queue = new PostgresAnalysisJobQueue();
  const shutdownController = new AbortController();
  let lastRecoveryAt = 0;
  let lastMaintenanceAt = 0;
  const maintenanceIntervalMs = 60 * 60_000;

  const shutdown = (signal: string) => {
    logger.info('worker_shutdown_requested', { signal, workerId });
    shutdownController.abort();
  };
  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));

  try {
    const recovered = await queue.recoverAbandonedJobs(
      new Date(Date.now() - environment.WORKER_LOCK_TIMEOUT_MS),
    );
    lastRecoveryAt = Date.now();
    logger.info('worker_ready', { workerId, recoveredJobs: recovered });

    let consecutiveFailures = 0;
    while (!shutdownController.signal.aborted) {
      try {
        if (Date.now() - lastRecoveryAt >= environment.WORKER_RECOVERY_INTERVAL_MS) {
          const recoveredJobs = await queue.recoverAbandonedJobs(
            new Date(Date.now() - environment.WORKER_LOCK_TIMEOUT_MS),
          );
          lastRecoveryAt = Date.now();
          if (recoveredJobs > 0) logger.warn('abandoned_jobs_recovered', { recoveredJobs });
        }
        if (Date.now() - lastMaintenanceAt >= maintenanceIntervalMs) {
          lastMaintenanceAt = Date.now();
          await runMaintenance().catch((error: unknown) =>
            logger.error('maintenance_failed', {
              error: error instanceof Error ? error.name : 'unknown',
            }),
          );
        }
        const job = await queue.claimNext(workerId);
        consecutiveFailures = 0;
        if (job)
          await processJob(
            queue,
            job,
            Math.max(1_000, Math.floor(environment.WORKER_LOCK_TIMEOUT_MS / 3)),
          );
        else await wait(environment.WORKER_POLL_INTERVAL_MS, shutdownController.signal);
      } catch (error) {
        // A database outage must not kill the worker: back off and keep polling. Leases of any
        // job in flight expire and are recovered once the database returns.
        consecutiveFailures += 1;
        const delay = Math.min(30_000, 1_000 * 2 ** Math.min(consecutiveFailures - 1, 5));
        logger.error('worker_loop_failed', {
          workerId,
          consecutiveFailures,
          retryInMs: delay,
          error:
            error instanceof AppError
              ? error.code
              : error instanceof Error
                ? error.name
                : 'unknown',
        });
        await wait(delay, shutdownController.signal);
      }
    }
  } finally {
    await queue.disconnect();
    logger.info('worker_stopped', { workerId });
  }
}

if (process.env.NODE_ENV !== 'test')
  startWorker().catch((error: unknown) => {
    logger.error('worker_start_failed', {
      error: error instanceof AppError ? error.code : 'BACKEND_UNAVAILABLE',
    });
    process.exitCode = 1;
  });
