/**
 * What ProspectAI may send to the AI provider, and for whom.
 *
 * Google's Gemini API Additional Terms (effective 23 March 2026, https://ai.google.dev/gemini-api/terms):
 * - Unpaid Services: Google may use prompts and responses to improve its products, human reviewers
 *   may read them, and "Do not submit sensitive, confidential, or personal information".
 * - "You may use only Paid Services when making API Clients available to users in the European
 *   Economic Area, Switzerland, or the United Kingdom."
 * - The API is a Paid Service only when called through a Cloud project with active billing.
 *
 * So, with Gemini on the unpaid tier (the default until the operator sets GEMINI_API_TIER=paid):
 * 1. requests from the EEA, Switzerland and the UK never reach Gemini (the analysis still
 *    completes with evidence and deterministic scores, marked as a partial result), and
 * 2. for everyone, email addresses and phone numbers are removed from page text before it is sent.
 * Redaction also runs on the paid tier: a business summary never needs contact details.
 */

/** ISO 3166-1 alpha-2: EU member states, the rest of the EEA (IS, LI, NO), Switzerland and the UK. */
export const PAID_ONLY_AI_REGIONS: ReadonlySet<string> = new Set([
  'AT',
  'BE',
  'BG',
  'HR',
  'CY',
  'CZ',
  'DK',
  'EE',
  'FI',
  'FR',
  'DE',
  'GR',
  'HU',
  'IE',
  'IT',
  'LV',
  'LT',
  'LU',
  'MT',
  'NL',
  'PL',
  'PT',
  'RO',
  'SK',
  'SI',
  'ES',
  'SE',
  'IS',
  'LI',
  'NO',
  'CH',
  'GB',
  // Gibraltar and the Crown Dependencies follow UK data rules closely; treat them the same.
  'GI',
  'GG',
  'JE',
  'IM',
]);

/** The aiStatus recorded when AI is skipped because of the request's region. */
export const AI_SKIPPED_REGION_STATUS = 'skipped_region';

type Environment = Record<string, string | undefined>;

export type AiDataTier = 'paid' | 'unpaid';

/**
 * Gemini is unpaid unless the operator states otherwise after enabling Cloud Billing on the
 * project that owns GEMINI_API_KEY. OpenAI's API does not train on API data by default, so the
 * OpenAI provider counts as paid.
 */
export function aiDataTier(environment: Environment = process.env): AiDataTier {
  const provider = (environment.AI_PROVIDER ?? 'openai').trim().toLowerCase();
  if (provider !== 'gemini') return 'paid';
  return environment.GEMINI_API_TIER?.trim().toLowerCase() === 'paid' ? 'paid' : 'unpaid';
}

/** Country of the request as set by the hosting edge (Vercel), or null when unknown. */
export function requestCountry(headers: Headers): string | null {
  const value = headers.get('x-vercel-ip-country')?.trim().toUpperCase();
  return value && /^[A-Z]{2}$/.test(value) ? value : null;
}

/**
 * True when AI may process a request from this country. On Vercel the country header is always
 * set; if it is missing there we cannot tell where the user is, so the unpaid tier fails closed.
 * Outside Vercel (local development, self-hosting) an unknown country is allowed.
 */
export function aiAllowedForCountry(
  country: string | null | undefined,
  environment: Environment = process.env,
): boolean {
  if (aiDataTier(environment) === 'paid') return true;
  if (!country) return environment.VERCEL !== '1';
  return !PAID_ONLY_AI_REGIONS.has(country.toUpperCase());
}

/** aiStatus to store at enqueue time, or undefined when AI may run. */
export function aiStatusForRequest(
  headers: Headers,
  environment: Environment = process.env,
): string | undefined {
  return aiAllowedForCountry(requestCountry(headers), environment)
    ? undefined
    : AI_SKIPPED_REGION_STATUS;
}

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
// A phone-like run: optional +, then digits with spaces, dots, dashes or brackets between them.
const PHONE_CANDIDATE = /\+?\(?\d[\d\s().-]{6,}\d/g;

/**
 * Removes email addresses and phone numbers from text sent to the AI provider. Phone numbers are
 * runs of 9 to 15 digits; shorter runs (years, prices, opening hours) are left alone.
 */
export function redactPersonalData(text: string): string {
  return text.replace(EMAIL, '[email removed]').replace(PHONE_CANDIDATE, (match) => {
    const digits = match.replace(/\D/g, '').length;
    if (digits < 9 || digits > 15) return match;
    return '[phone removed]';
  });
}
