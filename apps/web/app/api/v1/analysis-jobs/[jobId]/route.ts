import { PostgresAnalysisJobQueue } from '@prospectai/analysis';
import { apiError, requestId } from '@prospectai/api';
import { AppError } from '@prospectai/shared';
import { requireGuestSession } from '../../../../../lib/guest-session';
import { scheduleInlineAnalysis } from '../../../../../lib/inline-analysis';
import { requireRequestActor } from '../../../../../lib/request-actor';

const queue = new PostgresAnalysisJobQueue();

// Hosts without a dedicated worker pick up waiting jobs while the page polls (see
// lib/inline-analysis.ts), so the function needs room for one crawl plus the AI summary.
export const maxDuration = 300;

// A job still waiting this long after it became due gets picked up by the polling request.
const inlinePickupAfterMs = 8_000;

export async function GET(request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const id = requestId(request.headers);
  try {
    const authorization = request.headers.get('authorization');
    const organizationId = authorization?.startsWith('Guest ')
      ? (await requireGuestSession(request)).organizationId
      : (await requireRequestActor(request)).organizationId;
    const { jobId } = await params;
    const job = await queue.getProgress(organizationId, jobId);
    if (!job) throw new AppError('NOT_FOUND', 'Analysis job not found.', 404);
    // Covers a job whose enqueue-time pickup was lost (function recycled, deploy, retry backoff).
    if (
      (job.status === 'queued' || job.status === 'retry_pending') &&
      Date.now() - job.nextAttemptAt.getTime() >= inlinePickupAfterMs
    )
      scheduleInlineAnalysis('poll');
    return Response.json(
      { data: job },
      {
        headers: {
          'Cache-Control': 'private, no-store',
          'X-Request-Id': id,
        },
      },
    );
  } catch (error) {
    return apiError(error, id);
  }
}
