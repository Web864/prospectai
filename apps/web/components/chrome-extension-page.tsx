import { ArrowRight, Chrome } from 'lucide-react';
import Link from 'next/link';
import { analysisCategories, planAllowances } from '../lib/product-facts';
import { chromeExtensionName, chromeWebStoreUrl } from '../lib/site-metadata';
import { StructuredData, chromeExtensionSchema, faqStructuredData } from './structured-data';
import '../app/content.css';

/**
 * Every statement here is checked against the code: permissions against
 * apps/extension/manifest.config.ts, checks against lib/product-facts.ts, and AI and privacy
 * wording against docs/chrome-web-store/LISTING.md and the privacy policy. Update them together.
 */
const permissions = [
  [
    'activeTab',
    'Reads the address of the tab you are on, and only after you click the ProspectAI icon.',
  ],
  ['storage', 'Keeps your sign-in, the analysis in progress and your theme choice on your device.'],
  ['identity', 'Opens the ProspectAI sign-in page and receives the one-time sign-in code.'],
  [
    'alarms',
    'Checks a running analysis every 30 seconds so the icon badge shows when it is ready.',
  ],
  [
    'ProspectAI API host',
    'The only site the extension talks to. It never reads or changes the pages you visit.',
  ],
] as const;

export function extensionFaq(): Array<readonly [string, string]> {
  const { free } = planAllowances();
  return [
    [
      'What does the ProspectAI Chrome extension do?',
      'It audits the business website in your current tab when you click Analyze. ProspectAI checks a few public pages of that site for SEO, mobile, accessibility, conversion, trust and technical issues, then shows an opportunity score, the top problems with their evidence and the services you could pitch.',
    ],
    [
      'Is the ProspectAI extension free?',
      `Yes. The extension is free to install and you can run a few analyses as a guest without an account. A free account includes ${free} website analyses a month; paid plans add more.`,
    ],
    [
      'Does the extension slow down Chrome or the websites I visit?',
      'No. It has no content scripts, so it never runs code on the pages you browse. It only does work when you open the popup, and while an analysis you started is running it checks its status every 30 seconds.',
    ],
    [
      'What data does the extension collect?',
      'Only the address of the page you choose to analyze, sent when you click Analyze, plus your sign-in tokens stored on your device. It does not track browsing, read your history or read page content in your browser. The website is fetched by ProspectAI’s server.',
    ],
    [
      'How is this different from an SEO checker extension?',
      'SEO checker extensions report on-page SEO for marketers. ProspectAI is built for selling services: it groups findings by what you could sell, ranks prospects with an opportunity score and drafts a pitch from the evidence, which you review before sending.',
    ],
    [
      'Does it use AI?',
      'Scores and findings come from transparent rules, not AI. Google Gemini writes the business summary and pitch drafts from public website text with email addresses and phone numbers removed. AI text is not available in the EEA, Switzerland and the UK, where you get scores and evidence without it.',
    ],
    [
      'Which browsers are supported?',
      'Google Chrome 120 or later on Windows, macOS, Linux and ChromeOS. Other Chromium browsers that install from the Chrome Web Store may work but are not tested.',
    ],
  ];
}

const steps = [
  [
    'Install from the Chrome Web Store',
    'Add the extension, then pin it to your toolbar from the puzzle-piece menu.',
  ],
  [
    'Open a business website',
    'Go to the public homepage of the business you are thinking of pitching.',
  ],
  [
    'Click the icon, then Analyze',
    'ProspectAI checks a few key pages and shows progress. You can close the popup; the badge tells you when it is ready.',
  ],
  [
    'Review the evidence and pitch',
    'Read the score, the top problems with their evidence and the suggested services. Download the PDF report or save the lead to your workspace.',
  ],
] as const;

function InstallButton({ label = 'Add to Chrome, it’s free' }: { label?: string }) {
  return (
    <a
      className="button button-primary"
      href={chromeWebStoreUrl}
      target="_blank"
      rel="noopener"
      data-cta="install-extension"
    >
      <Chrome size={17} aria-hidden="true" /> {label}
    </a>
  );
}

export function ChromeExtensionPage() {
  const faq = extensionFaq();
  return (
    <main className="content-page extension-page">
      <StructuredData
        data={[
          { '@context': 'https://schema.org', ...chromeExtensionSchema() },
          faqStructuredData(faq),
        ]}
      />
      <div className="content-container article-layout">
        <article>
          <header className="article-head">
            <span className="content-eyebrow">
              <Chrome size={14} aria-hidden="true" /> Chrome extension
            </span>
            <h1>Audit any business website from your browser</h1>
            <p className="article-lead">
              {chromeExtensionName} is a free Chrome extension for freelancers, agencies and sales
              teams. Open a prospect’s website, click Analyze and get the problems worth pitching,
              each backed by evidence from the site.
            </p>
            <div className="extension-cta-row">
              <InstallButton />
              <Link className="button button-secondary" href="/how-it-works">
                See how it works <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </header>

          <div className="content-prose">
            <h2 id="what-it-does">What the extension does</h2>
            <p>
              It turns the website you are looking at into a short sales brief. ProspectAI’s server
              fetches a few public pages of the site, runs the same rule-based checks on each, and
              returns:
            </p>
            <ul>
              <li>an opportunity score calculated from the evidence, with the rules shown;</li>
              <li>the top problems found, each with the page and observation behind it;</li>
              <li>the services you could offer and a suggested next step for outreach;</li>
              <li>a downloadable PDF report, and a pitch draft when you are signed in.</li>
            </ul>

            <h2 id="how-to-use">How to audit a website with the extension</h2>
            <ol>
              {steps.map(([title, copy]) => (
                <li key={title}>
                  <strong>{title}.</strong> {copy}
                </li>
              ))}
            </ol>

            <h2 id="checks">What it checks</h2>
            <p>
              The extension runs the same checks as the ProspectAI web app. A finding is only
              reported with the evidence that triggered it.
            </p>
            <table>
              <caption className="sr-only">Checks by category</caption>
              <thead>
                <tr>
                  <th scope="col">Category</th>
                  <th scope="col">Checks</th>
                </tr>
              </thead>
              <tbody>
                {analysisCategories.map((category) => (
                  <tr key={category.id}>
                    <th scope="row">{category.name}</th>
                    <td>{category.checks.join('; ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              See every check and how scoring works on the <Link href="/features">features</Link>{' '}
              page.
            </p>

            <h2 id="who-its-for">Who it is for</h2>
            <p>
              Web designers looking for sites that need a rebuild, SEO agencies that want a specific
              opening line, AI automation consultants looking for missed enquiries, and outbound
              teams that want context before a call. The <Link href="/solutions">solutions</Link>{' '}
              page covers each workflow.
            </p>

            <h2 id="permissions">Permissions and privacy</h2>
            <p>
              The extension asks for the smallest set of permissions it needs. It has no content
              scripts, no access to all sites and no browsing-history permission.
            </p>
            <table>
              <caption className="sr-only">Permissions and why they are needed</caption>
              <thead>
                <tr>
                  <th scope="col">Permission</th>
                  <th scope="col">Why</th>
                </tr>
              </thead>
              <tbody>
                {permissions.map(([name, why]) => (
                  <tr key={name}>
                    <th scope="row">
                      <code>{name}</code>
                    </th>
                    <td>{why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              Full details are in the <Link href="/privacy">privacy policy</Link>.
            </p>

            <h2 id="faq">Frequently asked questions</h2>
            {faq.map(([question, answer]) => (
              <section key={question} className="extension-faq-item">
                <h3>{question}</h3>
                <p>{answer}</p>
              </section>
            ))}
          </div>
        </article>
        <aside className="article-aside">
          <nav className="article-toc" aria-label="On this page">
            <strong>On this page</strong>
            <ol>
              <li>
                <a href="#what-it-does">What it does</a>
              </li>
              <li>
                <a href="#how-to-use">How to use it</a>
              </li>
              <li>
                <a href="#checks">What it checks</a>
              </li>
              <li>
                <a href="#who-its-for">Who it is for</a>
              </li>
              <li>
                <a href="#permissions">Permissions and privacy</a>
              </li>
              <li>
                <a href="#faq">FAQ</a>
              </li>
            </ol>
          </nav>
          <div className="article-cta fx-card">
            <strong>Try it on your next prospect</strong>
            <p>Free to install. Run a few analyses as a guest, no account needed.</p>
            <InstallButton label="Add to Chrome" />
          </div>
        </aside>
      </div>
    </main>
  );
}
