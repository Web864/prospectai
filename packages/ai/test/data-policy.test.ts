import { describe, expect, it, vi } from 'vitest';
import {
  AI_SKIPPED_REGION_STATUS,
  OpenAiProvider,
  aiAllowedForCountry,
  aiDataTier,
  aiStatusForRequest,
  redactPersonalData,
} from '../src/index';

describe('AI data tier', () => {
  it('treats Gemini as unpaid unless GEMINI_API_TIER=paid', () => {
    expect(aiDataTier({ AI_PROVIDER: 'gemini' })).toBe('unpaid');
    expect(aiDataTier({ AI_PROVIDER: 'gemini', GEMINI_API_TIER: 'free' })).toBe('unpaid');
    expect(aiDataTier({ AI_PROVIDER: 'gemini', GEMINI_API_TIER: 'paid' })).toBe('paid');
    expect(aiDataTier({ AI_PROVIDER: 'openai' })).toBe('paid');
  });
});

describe('regional AI gating on the unpaid Gemini tier', () => {
  const unpaid = { AI_PROVIDER: 'gemini', VERCEL: '1' };
  it('blocks the EEA, Switzerland and the UK', () => {
    for (const country of ['DE', 'FR', 'IE', 'NO', 'IS', 'LI', 'CH', 'GB', 'gb'])
      expect(aiAllowedForCountry(country, unpaid)).toBe(false);
  });
  it('allows other regions', () => {
    for (const country of ['US', 'PK', 'IN', 'CA', 'AU', 'AE'])
      expect(aiAllowedForCountry(country, unpaid)).toBe(true);
  });
  it('fails closed on Vercel when the country header is missing', () => {
    expect(aiAllowedForCountry(null, unpaid)).toBe(false);
    expect(aiAllowedForCountry(null, { AI_PROVIDER: 'gemini' })).toBe(true);
  });
  it('allows every region on the paid tier', () => {
    expect(aiAllowedForCountry('DE', { ...unpaid, GEMINI_API_TIER: 'paid' })).toBe(true);
  });
  it('maps request headers to the stored aiStatus', () => {
    expect(aiStatusForRequest(new Headers({ 'x-vercel-ip-country': 'DE' }), unpaid)).toBe(
      AI_SKIPPED_REGION_STATUS,
    );
    expect(aiStatusForRequest(new Headers({ 'x-vercel-ip-country': 'US' }), unpaid)).toBe(
      undefined,
    );
  });
});

describe('redactPersonalData', () => {
  it('removes emails and phone numbers', () => {
    const text =
      'Call +1 (415) 555-0123 or 020 7946 0958, email Hello.Team@tartine.example.com today.';
    const redacted = redactPersonalData(text);
    expect(redacted).not.toMatch(/555-0123|7946|tartine\.example|Hello\.Team/);
    expect(redacted).toContain('[phone removed]');
    expect(redacted).toContain('[email removed]');
  });
  it('keeps years, prices, hours and short numbers', () => {
    const text = 'Since 2008. Open 7:30-19:00. Loaf $12.50, 2019-2024 awards, suite 1200.';
    expect(redactPersonalData(text)).toBe(text);
  });
  it('is applied to every provider request', async () => {
    const fetcher = vi.fn(async () =>
      Response.json({
        choices: [{ message: { content: '{"companyName":"A","summary":"B","confidence":0.5}' } }],
      }),
    );
    const provider = new OpenAiProvider(
      { apiKey: 'k', model: 'm', baseUrl: 'https://ai.example/v1' },
      fetcher as unknown as typeof fetch,
    );
    await provider.analyzeBusiness({
      domain: 'example.com',
      title: 'Example',
      description: null,
      headings: [],
      boundedText: 'Contact owner@example.com or +44 20 7946 0958.',
    });
    const [, init] = fetcher.mock.calls[0] as unknown as [unknown, RequestInit];
    const body = JSON.parse(String(init.body));
    const user = body.messages[1].content as string;
    expect(user).not.toContain('owner@example.com');
    expect(user).not.toContain('7946');
    expect(() => JSON.parse(user)).not.toThrow();
  });
});
