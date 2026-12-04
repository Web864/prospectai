/**
 * Builds the default email that accompanies a client report.
 *
 * Every specific claim in the draft comes from persisted findings for the analysis: issue titles,
 * their recorded impact (description) and recommendation. Nothing is invented when evidence is
 * missing; the draft falls back to neutral wording instead.
 */

export interface ClientReportFinding {
  title: string;
  category: string;
  severity: string;
  description: string | null;
  recommendation?: string | undefined;
  commercialRelevance?: number;
}

export interface ClientReportDraftInput {
  contactName?: string | null;
  websiteUrl: string;
  domain: string;
  senderName?: string | null;
  findings: ClientReportFinding[];
}

const severityRank: Record<string, number> = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1, INFO: 0 };

const categoryBenefit: Record<string, string> = {
  technical: 'make the site more secure and reliable for visitors',
  seo: 'help more people find the site in search results',
  performance: 'make pages load faster, especially on mobile',
  mobile: 'make the site easier to use on phones',
  accessibility: 'make the site usable for more of your visitors',
  ux: 'make it easier for visitors to find what they need',
  conversion: 'make it easier for visitors to get in touch or buy',
  trust: 'give new visitors more confidence in the business',
  content: 'explain your services more clearly to new visitors',
  business: 'make it clearer what the business offers',
};

const lowerFirst = (value: string) =>
  /^[A-Z][a-z]/.test(value) ? value.charAt(0).toLowerCase() + value.slice(1) : value;
const withoutPeriod = (value: string) => value.trim().replace(/[.\s]+$/, '');
const firstName = (value: string) => value.trim().split(/\s+/)[0] ?? value.trim();

/** Findings ordered the way a client should hear about them: most severe and relevant first. */
export function prioritizedFindings<T extends ClientReportFinding>(findings: readonly T[]): T[] {
  return findings
    .filter((finding) => (severityRank[finding.severity.toUpperCase()] ?? 0) > 0)
    .map((finding, index) => ({ finding, index }))
    .sort(
      (a, b) =>
        (severityRank[b.finding.severity.toUpperCase()] ?? 0) -
          (severityRank[a.finding.severity.toUpperCase()] ?? 0) ||
        (b.finding.commercialRelevance ?? 0) - (a.finding.commercialRelevance ?? 0) ||
        a.index - b.index,
    )
    .map(({ finding }) => finding);
}

/** Recommendations generated as a generic fallback read as internal notes, not client advice. */
function clientRecommendation(finding: ClientReportFinding) {
  const value = finding.recommendation?.trim();
  if (!value || /^Review .* on the cited page/i.test(value)) return null;
  return withoutPeriod(value);
}

export function buildClientReportDraft(input: ClientReportDraftInput) {
  const greeting = input.contactName?.trim() ? `Hi ${firstName(input.contactName)},` : 'Hi there,';
  const site = input.websiteUrl || `https://${input.domain}`;
  const top = prioritizedFindings(input.findings);
  const [first, second] = top;
  const paragraphs: string[] = [greeting];

  if (first) {
    const quote = (finding: ClientReportFinding) => `\u201c${withoutPeriod(finding.title)}\u201d`;
    const issues = second ? `${quote(first)} and ${quote(second)}` : quote(first);
    const benefit =
      categoryBenefit[first.category.toLowerCase()] ?? 'make the site easier to use for visitors';
    const impact = first.description ? lowerFirst(withoutPeriod(first.description)) : null;
    const fix = clientRecommendation(first);
    paragraphs.push(
      `We reviewed ${site} and found a few areas where improvements could make the site easier to use. In particular, we found ${issues}.`,
      `We recommend starting with ${quote(first)}${fix ? `: ${lowerFirst(fix)}` : ''}. Fixing it would ${benefit}${
        impact ? `, since right now ${impact}` : ''
      }.`,
    );
  } else {
    paragraphs.push(
      `We reviewed ${site} and put together a short report on how the site is working today, with a few suggestions for where it could improve.`,
    );
  }

  paragraphs.push(
    "I've attached the full report with the findings and recommended next steps. If you'd like, we can walk through the report together and discuss which improvements to tackle first.",
    `Best,\n${input.senderName?.trim() || '[Your name]'}`,
  );

  return {
    subject: `Website review for ${input.domain}`,
    message: paragraphs.join('\n\n'),
  };
}
