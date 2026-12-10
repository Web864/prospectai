import { analysisCategories, planAllowances } from '../../lib/product-facts';
import {
  absoluteUrl,
  chromeExtensionName,
  chromeWebStoreUrl,
  publicPages,
  siteDescription,
  siteName,
} from '../../lib/site-metadata';

// Rebuilt with the site. Facts come from the same modules the pages use, so this file cannot
// describe a feature or check that the product does not have.
export const dynamic = 'force-static';

/** Plain-text summary for AI assistants and agents (https://llmstxt.org). */
export function GET() {
  const { free, pro, agency } = planAllowances();
  const pages = publicPages
    .filter((page) => !['/privacy', '/terms'].includes(page.path))
    .map((page) => `- [${page.label}](${absoluteUrl(page.path)}): ${page.description}`);
  const body = [
    `# ${siteName}`,
    '',
    `> ${siteDescription}`,
    '',
    `${siteName} is a website audit and prospecting tool for freelancers, web design agencies, SEO agencies, AI automation consultants and small sales teams. Enter a business website (or click Analyze in the Chrome extension) and ${siteName} checks a few public pages, records each finding with its evidence, calculates an opportunity score with transparent rules and suggests the services you could pitch. Signed-in users can draft an outreach pitch with AI, export a PDF report and track leads.`,
    '',
    '## Key facts',
    '',
    `- Chrome extension: "${chromeExtensionName}", ${chromeWebStoreUrl}. Free to install; works on Chrome 120+. No content scripts; it reads the current tab's address only when the user clicks the icon.`,
    `- Checks: ${analysisCategories.map((category) => `${category.name} (${category.checks.join('; ')})`).join('. ')}.`,
    '- Scores and findings come from deterministic rules, not AI. AI (Google Gemini) writes business summaries and pitch drafts from public website text with contact details removed; it is not available in the EEA, Switzerland and the UK.',
    `- Plans: Free (${free} analyses a month, no card), Pro (${pro} a month), Agency (${agency} a month). A few guest analyses work without an account.`,
    '- It does not find email addresses, scrape contact lists or white-label reports, and nothing is emailed to a prospect unless the user confirms the recipient.',
    '',
    '## Pages',
    '',
    ...pages,
    '',
    '## Optional',
    '',
    `- [Privacy policy](${absoluteUrl('/privacy')})`,
    `- [Terms of service](${absoluteUrl('/terms')})`,
    '',
  ].join('\n');
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
