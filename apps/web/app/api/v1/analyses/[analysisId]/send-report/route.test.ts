import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '@prospectai/shared';

const mocks = vi.hoisted(() => ({
  actor: vi.fn(),
  findAnalysis: vi.fn(),
  findLead: vi.fn(),
  findUser: vi.fn(),
  updateLead: vi.fn(),
  transaction: vi.fn(),
  generate: vi.fn(),
  rate: vi.fn(),
  send: vi.fn(),
  configured: vi.fn(),
}));
vi.mock('../../../../../../lib/request-actor', () => ({ requireRequestActor: mocks.actor }));
vi.mock('@prospectai/database', () => ({
  Prisma: { sql: () => '', JsonNull: null },
  prisma: {
    websiteAnalysis: { findFirst: mocks.findAnalysis },
    lead: { findFirst: mocks.findLead, update: mocks.updateLead },
    user: { findUnique: mocks.findUser },
    $transaction: mocks.transaction,
  },
}));
vi.mock('../../../../../../lib/rate-limit', () => ({ enforceRateLimit: mocks.rate }));
vi.mock('../../../../../../lib/email', () => ({
  sendClientEmail: mocks.send,
  clientEmailConfigured: mocks.configured,
}));
vi.mock('../../../../../../lib/analysis-pdf', async (original) => ({
  ...(await original<object>()),
  generateAnalysisPdf: mocks.generate,
}));
import { GET, POST } from './route';

const analysis = {
  id: 'analysis',
  websiteId: 'site',
  status: 'COMPLETED',
  completedAt: new Date(),
  websiteScore: 62,
  opportunityScore: 81,
  confidence: 0.8,
  businessSummary: null,
  aiStatus: null,
  website: { domain: 'acme.test', canonicalUrl: 'https://acme.test/' },
  findings: [
    {
      title: 'No clear conversion action detected',
      category: 'Conversion',
      severity: 'HIGH',
      description: null,
      commercialRelevance: 0.9,
      confidence: 0.8,
      evidence: { observation: 'No CTA', recommendation: 'Add a primary call to action.' },
      sourceUrl: 'https://acme.test/',
    },
  ],
  opportunities: [],
};
const lead = {
  id: 'lead',
  status: 'NEW',
  contacts: [{ id: 'c1', name: 'Jordan Smith', email: 'jordan@acme.test' }],
};
const params = { params: Promise.resolve({ analysisId: 'analysis' }) };
const body = {
  to: 'jordan@acme.test',
  subject: 'Website review for acme.test',
  message: 'Hi Jordan, here is the report we discussed for your site.',
  confirmRecipient: true,
};
const post = (payload: object) =>
  POST(
    new Request('http://localhost/api/v1/analyses/analysis/send-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
    params,
  );

beforeEach(() => {
  vi.clearAllMocks();
  mocks.actor.mockResolvedValue({ organizationId: 'org-a', userId: 'user-a' });
  mocks.findAnalysis.mockResolvedValue(analysis);
  mocks.findLead.mockResolvedValue(lead);
  mocks.findUser.mockResolvedValue({ email: 'me@agency.test', profile: { displayName: 'Asad' } });
  mocks.generate.mockResolvedValue(new TextEncoder().encode('%PDF-test'));
  mocks.configured.mockReturnValue(true);
  mocks.send.mockResolvedValue({ delivered: true, adapter: 'resend' });
});

describe('send report draft', () => {
  it('returns saved contacts and a grounded draft for the workspace analysis', async () => {
    const response = await GET(new Request('http://localhost/x'), params);
    const { data } = await response.json();
    expect(response.status).toBe(200);
    expect(mocks.findAnalysis.mock.calls[0]?.[0].where).toEqual({
      id: 'analysis',
      organizationId: 'org-a',
      guestSessionId: null,
    });
    expect(data.recipients).toEqual([
      { contactId: 'c1', name: 'Jordan Smith', email: 'jordan@acme.test' },
    ]);
    expect(data.message).toMatch(/^Hi Jordan,/);
    expect(data.message).toContain('No clear conversion action detected');
    expect(data.replyTo).toBe('me@agency.test');
    expect(data.emailConfigured).toBe(true);
    expect(data.attachmentName).toBe('ProspectAI-acme.test-analysis.pdf');
  });
});

describe('send report', () => {
  it('requires explicit recipient confirmation', async () => {
    expect((await post({ ...body, confirmRecipient: undefined })).status).toBe(400);
    expect((await post({ ...body, confirmRecipient: false })).status).toBe(400);
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it('rejects header injection in the subject', async () => {
    expect((await post({ ...body, subject: 'Hi\r\nBcc: x@y.z' })).status).toBe(400);
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it('fails clearly before generating anything when email is not configured', async () => {
    mocks.configured.mockReturnValue(false);
    const response = await post(body);
    expect(response.status).toBe(503);
    expect((await response.json()).error.message).toContain('RESEND_API_KEY');
    expect(mocks.generate).not.toHaveBeenCalled();
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it('emails the client copy of the PDF and records the activity on the lead', async () => {
    const response = await post(body);
    expect(response.status).toBe(200);
    expect((await response.json()).data).toEqual({
      delivered: true,
      recipient: 'jordan@acme.test',
      message: 'Report sent to jordan@acme.test.',
    });
    expect(mocks.generate.mock.calls[0]?.[0].pitches).toEqual([]);
    const email = mocks.send.mock.calls[0]?.[0];
    expect(email.to).toBe('jordan@acme.test');
    expect(email.replyTo).toBe('me@agency.test');
    expect(email.attachments[0].filename).toBe('ProspectAI-acme.test-analysis.pdf');
    const update = mocks.updateLead.mock.calls[0]?.[0];
    expect(update.data.status).toBe('CONTACTED');
    expect(update.data.contacts).toBeUndefined();
    expect(update.data.activities.create).toMatchObject({
      type: 'report.sent',
      metadata: { analysisId: 'analysis', recipient: 'jordan@acme.test' },
    });
  });

  it('saves a new recipient as a lead contact when asked', async () => {
    await post({ ...body, to: 'Owner@Acme.test', recipientName: 'Sam', saveContact: true });
    expect(mocks.send.mock.calls[0]?.[0].to).toBe('owner@acme.test');
    expect(mocks.updateLead.mock.calls[0]?.[0].data.contacts).toEqual({
      create: [{ email: 'owner@acme.test', name: 'Sam' }],
    });
  });

  it('does not record a send that was only captured in development', async () => {
    mocks.send.mockResolvedValue({ delivered: false, adapter: 'development' });
    const response = await post(body);
    expect((await response.json()).data.delivered).toBe(false);
    expect(mocks.updateLead).not.toHaveBeenCalled();
  });

  it('returns 404 for another tenant analysis without sending', async () => {
    mocks.findAnalysis.mockResolvedValue(null);
    expect((await post(body)).status).toBe(404);
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it('rejects unauthenticated requests', async () => {
    mocks.actor.mockRejectedValue(new AppError('UNAUTHENTICATED', 'Authentication required.', 401));
    expect((await post(body)).status).toBe(401);
    expect(mocks.findAnalysis).not.toHaveBeenCalled();
  });
});
