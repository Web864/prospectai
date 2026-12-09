import { AppError } from '@prospectai/shared';

/**
 * Chrome Web Store item ID of the published ProspectAI extension, as shown in the Developer
 * Dashboard for "ProspectAI – Website Prospect Analyzer". Extension IDs are public (they appear
 * in the store URL), so this is not a secret.
 */
export const PUBLISHED_EXTENSION_IDS = ['ocdpdgelbcofmnocndlnjmdakokpanpd'] as const;

const EXTENSION_ID = /^[a-p]{32}$/;

type Environment = Record<string, string | undefined>;

/**
 * Extension IDs allowed to receive sign-in codes.
 *
 * - EXTENSION_ALLOWED_IDS (comma separated) always wins when set.
 * - Otherwise a production build (NODE_ENV=production, which includes Vercel previews) allows
 *   only the published store item, so a deployment never fails open.
 * - Only local development (NODE_ENV not production) with no list accepts any extension, so an
 *   unpacked build with its own ID can sign in against a local server.
 */
export function allowedExtensionIds(environment: Environment = process.env): string[] | 'any' {
  const configured = (environment.EXTENSION_ALLOWED_IDS ?? '')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  if (configured.length > 0) return configured;
  if (environment.NODE_ENV === 'production') return [...PUBLISHED_EXTENSION_IDS];
  return 'any';
}

/**
 * The approval page sends the authorization code to `redirectUri`. Any extension can own a
 * `<id>.chromiumapp.org` redirect, so only allowlisted extension IDs may receive codes.
 */
export function assertAllowedExtensionRedirect(
  redirectUri: string,
  environment: Environment = process.env,
) {
  let url: URL;
  try {
    url = new URL(redirectUri);
  } catch {
    throw new AppError('FORBIDDEN', 'This extension is not authorized to connect.', 403);
  }
  const hostname = url.hostname.toLowerCase();
  const id = hostname.endsWith('.chromiumapp.org')
    ? hostname.slice(0, -'.chromiumapp.org'.length)
    : '';
  if (url.protocol !== 'https:' || !EXTENSION_ID.test(id))
    throw new AppError('FORBIDDEN', 'This extension is not authorized to connect.', 403);
  const allowed = allowedExtensionIds(environment);
  if (allowed !== 'any' && !allowed.includes(id))
    throw new AppError('FORBIDDEN', 'This extension is not authorized to connect.', 403);
}
