import { afterEach, describe, expect, it, vi } from 'vitest';
import { clientEmailConfigured, sendClientEmail } from './email';

const input = {
  to: 'owner@acme.test',
  subject: 'Website review',
  text: 'Hello',
  replyTo: 'me@agency.test',
  attachments: [{ filename: 'report.pdf', content: new TextEncoder().encode('%PDF') }],
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('client email', () => {
  it('refuses to send, with setup guidance, when Resend is not configured', async () => {
    vi.stubEnv('EMAIL_PROVIDER', 'auto');
    vi.stubEnv('RESEND_API_KEY', '');
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    expect(clientEmailConfigured()).toBe(false);
    await expect(sendClientEmail(input)).rejects.toMatchObject({
      status: 503,
      message: expect.stringContaining('RESEND_API_KEY'),
    });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('treats the placeholder sender as not configured', () => {
    vi.stubEnv('RESEND_API_KEY', 're_test');
    vi.stubEnv('EMAIL_FROM', undefined);
    expect(clientEmailConfigured()).toBe(false);
  });

  it('sends the PDF as a base64 attachment with reply-to through Resend', async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test');
    vi.stubEnv('EMAIL_FROM', 'reports@agency.test');
    const fetch = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetch);
    await expect(sendClientEmail(input)).resolves.toEqual({ delivered: true, adapter: 'resend' });
    const body = JSON.parse(fetch.mock.calls[0]?.[1].body);
    expect(body).toMatchObject({
      from: 'reports@agency.test',
      to: ['owner@acme.test'],
      reply_to: 'me@agency.test',
      attachments: [{ filename: 'report.pdf', content: Buffer.from('%PDF').toString('base64') }],
    });
  });

  it('captures without delivering only in explicit development mode', async () => {
    vi.stubEnv('EMAIL_PROVIDER', 'development');
    vi.stubEnv('NODE_ENV', 'development');
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    await expect(sendClientEmail(input)).resolves.toEqual({
      delivered: false,
      adapter: 'development',
    });
    expect(fetch).not.toHaveBeenCalled();
  });
});
