import { pathToFileURL } from 'node:url';
import { runMaintenance } from '@prospectai/analysis-runner';
import { prisma } from '@prospectai/database';
import { createLogger } from '@prospectai/shared';

export { runMaintenance };

const logger = createLogger('maintenance-worker');

const invokedDirectly =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]!).href;

// `pnpm --filter @prospectai/worker maintenance` runs one pass; the worker also runs it on a timer.
if (process.env.NODE_ENV !== 'test' && invokedDirectly)
  runMaintenance()
    .catch((error: unknown) => {
      logger.error('maintenance_failed', {
        error: error instanceof Error ? error.message : 'Unknown maintenance failure',
      });
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
