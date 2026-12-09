import { apiError, parseJson, requestId } from '@prospectai/api';
import { AppError } from '@prospectai/shared';
import { enforceRateLimit } from '../../../../lib/rate-limit';
import { siteUrl } from '../../../../lib/site-metadata';
import { storeSupportRequest, supportRequestSchema } from '../../../../lib/support';

export const dynamic = 'force-dynamic';

/**
 * Public support form (/contact). Requests are stored and listed for site admins at
 * /admin/support. Anonymous, so it is bounded by a per-client limit, a site-wide daily ceiling,
 * a same-origin check and a honeypot field.
 */
export async function POST(request: Request) {
  const id = requestId(request.headers);
  try {
    const origin = request.headers.get('origin');
    if (origin && origin !== siteUrl().origin)
      throw new AppError('FORBIDDEN', 'Cross-origin requests are not allowed.', 403);
    await enforceRateLimit(request, 'support.request', 5, 60 * 60_000);
    await enforceRateLimit(request, 'support.request.global', 300, 24 * 60 * 60_000, 'global');
    const input = await parseJson(request, supportRequestSchema);
    // Bots fill the hidden field; answer as if it worked so they learn nothing.
    const reference = input.company ? 'PA-RECEIVED' : await storeSupportRequest(input);
    return Response.json(
      {
        data: {
          reference,
          message: 'Thanks. Your message has reached the ProspectAI team.',
        },
      },
      { status: 201, headers: { 'Cache-Control': 'no-store', 'X-Request-Id': id } },
    );
  } catch (error) {
    return apiError(error, id);
  }
}
