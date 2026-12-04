import { describe, expect, it } from 'vitest';
import { buildClientReportDraft, prioritizedFindings } from './client-report-message';

const findings = [
  {
    title: 'Social sharing metadata is missing',
    category: 'SEO',
    severity: 'LOW',
    description: 'Shared links show no preview.',
    commercialRelevance: 0.3,
  },
  {
    title: 'Website does not use HTTPS',
    category: 'Technical',
    severity: 'CRITICAL',
    description: 'Visitors and browsers cannot rely on an encrypted connection.',
    recommendation:
      'Review website does not use https on the cited page and verify the appropriate change.',
    commercialRelevance: 0.8,
  },
  {
    title: 'No clear conversion action detected',
    category: 'Conversion',
    severity: 'HIGH',
    description: null,
    recommendation: 'Add a primary call to action above the fold.',
    commercialRelevance: 0.9,
  },
  { title: 'Informational note', category: 'SEO', severity: 'INFO', description: null },
];

describe('client report draft', () => {
  it('orders findings by severity, then relevance, and drops informational ones', () => {
    expect(prioritizedFindings(findings).map((finding) => finding.severity)).toEqual([
      'CRITICAL',
      'HIGH',
      'LOW',
    ]);
  });

  it('grounds the message in the two highest-priority findings', () => {
    const draft = buildClientReportDraft({
      contactName: 'Jordan Smith',
      websiteUrl: 'http://acme.test/',
      domain: 'acme.test',
      senderName: 'Asad',
      findings,
    });
    expect(draft.subject).toBe('Website review for acme.test');
    expect(draft.message).toMatch(/^Hi Jordan,/);
    expect(draft.message).toContain('We reviewed http://acme.test/');
    expect(draft.message).toContain(
      '“Website does not use HTTPS” and “No clear conversion action detected”',
    );
    expect(draft.message).toContain(
      'Fixing it would make the site more secure and reliable for visitors, since right now visitors and browsers cannot rely on an encrypted connection.',
    );
    // Generic internal fallback recommendations never reach the client.
    expect(draft.message).not.toContain('cited page');
    expect(draft.message).toContain("I've attached the full report");
    expect(draft.message.endsWith('Best,\nAsad')).toBe(true);
  });

  it('includes a specific recommendation when the finding has one', () => {
    const draft = buildClientReportDraft({
      websiteUrl: 'https://acme.test',
      domain: 'acme.test',
      findings: [findings[2]!],
    });
    expect(draft.message).toMatch(/^Hi there,/);
    expect(draft.message).toContain(
      'We recommend starting with “No clear conversion action detected”: add a primary call to action above the fold.',
    );
    expect(draft.message).toContain('[Your name]');
  });

  it('does not invent issues when there are no actionable findings', () => {
    const draft = buildClientReportDraft({
      websiteUrl: 'https://acme.test',
      domain: 'acme.test',
      findings: [findings[3]!],
    });
    expect(draft.message).not.toContain('In particular');
    expect(draft.message).toContain('put together a short report');
  });
});
