/**
 * Public, verifiable facts about what ProspectAI does, shared by the marketing pages.
 *
 * The check names mirror the rules in packages/analysis/src/evidence.ts and the category
 * weights mirror packages/scoring/src/index.ts. Keep them in sync when either changes, so the
 * website never describes a check the product does not run.
 */
export const analysisCategories = [
  {
    id: 'technical',
    name: 'Technical',
    summary: 'Is the site served securely and reliably?',
    checks: ['Website does not use HTTPS'],
  },
  {
    id: 'seo',
    name: 'SEO',
    summary: 'Can search engines understand each page?',
    checks: ['Page title is missing', 'Meta description is missing', 'No H1 heading detected'],
  },
  {
    id: 'performance',
    name: 'Performance',
    summary: 'Does the site respond quickly?',
    checks: ['Initial response is slow'],
  },
  {
    id: 'mobile',
    name: 'Mobile',
    summary: 'Does it work on a phone?',
    checks: ['Mobile viewport configuration is missing'],
  },
  {
    id: 'accessibility',
    name: 'Accessibility',
    summary: 'Can everyone use it?',
    checks: [
      'Images lack alternative text',
      'Form controls lack detectable labels',
      'Document language is not declared',
    ],
  },
  {
    id: 'conversion',
    name: 'Conversion',
    summary: 'Can a visitor become a customer?',
    checks: ['No clear conversion action detected', 'Contact path is difficult to find'],
  },
  {
    id: 'trust',
    name: 'Trust',
    summary: 'Does it look credible when shared?',
    checks: ['Social sharing metadata is missing'],
  },
  {
    id: 'content',
    name: 'Content',
    summary: 'Is the page structure clear?',
    checks: ['Page hierarchy is unclear', 'Heading levels skip'],
  },
] as const;

const allowance = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : fallback;
};

/** Monthly website analysis allowances, read from the same variables the billing code uses. */
export function planAllowances() {
  return {
    free: allowance(process.env.FREE_MONTHLY_ANALYSIS_LIMIT, 10),
    pro: allowance(process.env.PRO_MONTHLY_ANALYSIS_LIMIT, 100),
    agency: allowance(process.env.AGENCY_MONTHLY_ANALYSIS_LIMIT, 500),
  };
}

/** The audiences ProspectAI is built for, each with its own section on /solutions. */
export const audiences = [
  {
    id: 'web-designers',
    name: 'Web designers and developers',
    short: 'Web designers',
    keyword: 'Find web design clients',
    problem:
      'Most local business sites look fine at a glance. The ones worth a call have problems you can only see by checking: no mobile viewport, no clear way to get in touch, or no HTTPS.',
    helps: [
      'Mobile, conversion and technical findings show which sites need a rebuild or a fix.',
      'Each finding links to the page and the observation behind it, so your first email can be specific.',
      'Export a PDF report to attach to your outreach or bring to a discovery call.',
    ],
    categories: ['Mobile', 'Conversion', 'Technical'],
  },
  {
    id: 'seo-agencies',
    name: 'SEO and digital marketing agencies',
    short: 'SEO agencies',
    keyword: 'Get SEO clients',
    problem:
      'Generic "I noticed your SEO could be better" emails get ignored. Prospects reply when you name the exact gap on their own site.',
    helps: [
      'SEO, content and trust checks surface missing titles, descriptions, headings and sharing metadata.',
      'The opportunity score ranks a list of prospects so the team works the strongest cases first.',
      'Track every prospect from new to won in the leads pipeline, with notes and pitch history.',
    ],
    categories: ['SEO', 'Content', 'Trust'],
  },
  {
    id: 'ai-automation-consultants',
    name: 'AI automation agencies and consultants',
    short: 'AI and automation',
    keyword: 'Find AI automation clients',
    problem:
      'Selling automation starts with knowing where a business loses leads. A website with no contact path or no clear next step is a concrete place to begin.',
    helps: [
      'Conversion findings point to missed enquiries, a natural opening for chat, booking or follow-up automation.',
      'AI-assisted interpretation explains why each finding may matter commercially, grounded in the stored evidence.',
      'Draft a pitch from the evidence and edit it before anything is sent.',
    ],
    categories: ['Conversion', 'Accessibility', 'Performance'],
  },
  {
    id: 'sales-teams',
    name: 'Small sales and outbound teams',
    short: 'Sales teams',
    keyword: 'Research prospects faster',
    problem:
      'Reps spend the first ten minutes of every call guessing what the prospect cares about. Website evidence gives that context before the call.',
    helps: [
      'Analyze the site you are viewing with the Chrome extension, without leaving the page.',
      "The Agency plan's larger monthly allowance and one workspace keep research, scores and pitches together.",
      'Usage and billing are visible in the workspace, so allowances never surprise anyone.',
    ],
    categories: ['Conversion', 'SEO', 'Mobile'],
  },
] as const;
