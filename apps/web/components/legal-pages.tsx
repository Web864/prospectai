import Link from 'next/link';
import { aiDataTier, type AiDataTier } from '@prospectai/ai';
import { supportEmail } from '../lib/support';

type Section = { heading: string; paragraphs?: string[]; items?: string[] };

export const POLICY_LAST_UPDATED = '9 December 2026';

function aiSection(tier: AiDataTier): Section {
  const shared =
    'When you run an analysis, our server sends the analyzed website’s domain, page title, description, headings and up to 40,000 characters of text retrieved from its public pages to the Google Gemini API to produce a short business summary. When you ask for a pitch draft, the business summary, findings and chosen opportunity are sent. Before anything is sent, email addresses and phone numbers are removed from the text. Your name, email address, account details and browsing are never sent to the AI provider. Scores are calculated by deterministic rules, not by the AI model. AI output is validated before it is stored, can still be wrong, and should be reviewed before you rely on it or send it.';
  if (tier === 'paid')
    return {
      heading: 'AI processing (Google Gemini)',
      paragraphs: [
        shared,
        'ProspectAI uses the paid Gemini API. Under Google’s Gemini API terms for paid services, Google does not use these prompts or responses to improve its products, and logs them for a limited period only to detect and prevent abuse and for legal reasons.',
      ],
    };
  return {
    heading: 'AI processing (Google Gemini)',
    paragraphs: [
      shared,
      'ProspectAI currently uses the unpaid tier of the Gemini API. Under Google’s Gemini API terms for unpaid services, Google may use the content sent and the responses to provide, improve and develop its products and machine learning technologies, and human reviewers may read and annotate them. Google states that it disconnects this content from our account and API key before reviewers see it. Because of this, we send only public website content with contact details removed, never your account or identity, and you should not analyze pages that contain confidential or personal information.',
      'Google’s terms do not allow unpaid Gemini services for users in the European Economic Area, Switzerland or the United Kingdom. For requests from those regions (determined from the country our hosting provider derives from your IP address, which we do not store), ProspectAI does not call the AI provider: analyses complete with evidence and rule-based scores and are marked as partial results, and pitch drafts and AI answers in the website assistant are unavailable.',
    ],
  };
}

function privacySections(tier: AiDataTier): Section[] {
  return [
    {
      heading: 'Summary',
      paragraphs: [
        'ProspectAI is a web application and a Chrome extension that analyze public business websites you choose and help you plan sales outreach. We collect what we need to run your account and the analyses you ask for. We do not sell personal information, we do not use it for advertising, and the Chrome extension does not monitor your browsing.',
      ],
    },
    {
      heading: 'Information we collect',
      items: [
        'Account information: your email address, an optional display name, a salted scrypt hash of your password (or your Google account email if you sign in with Google), your workspace name and your role in it.',
        'Onboarding answers: your role, the services you sell, target industries and locations, and outreach preferences.',
        'Analyses you request: the address of the website you choose to analyze, the text and metadata our server retrieves from up to a few of that site’s public pages, and the findings, scores, opportunities and pitch drafts produced from them. Retrieved pages can include contact details the website itself publishes, such as a business email address or phone number.',
        'Workspace content you add: leads, notes, contacts, activity and report emails you choose to send to a recipient you confirm.',
        'Guest trial data: when you use the extension without an account, an opaque guest token and the analyses run with it.',
        'Sign-in credentials: session cookies for the web app, and short-lived access tokens and rotating refresh tokens for the extension. We store tokens only as one-way hashes.',
        'Support messages: the email address, optional name, topic and message you send through the contact form.',
        'Billing information: if you subscribe to a paid plan, your plan and subscription status. Card details are entered on and stored by Stripe, never by ProspectAI, and the Chrome extension never handles payment information.',
        'Security and technical information: audit records of security-relevant events (for example sign-ins and subscription changes); a one-way hash of your IP address used for rate limiting; the country our hosting provider derives from your IP address, used only to decide whether AI processing is available (see below) and not stored; and request logs kept by our hosting provider.',
      ],
    },
    {
      heading: 'What the Chrome extension does',
      paragraphs: [
        'The extension uses Chrome’s activeTab permission: when you click its icon, it reads the address (URL) of the tab you are on so it can show which site you are about to analyze. It sends that address to ProspectAI only when you click Analyze. It has no content scripts, does not read the content of pages in your browser, does not read your browsing history, and does nothing in the background except check whether an analysis you started has finished.',
        'Analysis runs on our servers, which retrieve the public website directly. The extension stores in Chrome’s local extension storage your sign-in or guest token, the analysis in progress, and your theme choice. Signing out removes the sign-in token, and uninstalling the extension removes all of it.',
      ],
    },
    {
      heading: 'How we use information',
      items: [
        'To provide the analyses, reports, opportunities and pitch drafts you request, and to show your results and history.',
        'To create and secure your account, keep you signed in, prevent abuse and enforce plan limits.',
        'To answer support requests and send transactional email such as verification and password reset messages.',
        'To process subscriptions, if you choose a paid plan.',
      ],
      paragraphs: [
        'We use information only for these purposes. We do not sell it, use it for advertising, or use it to determine creditworthiness or for lending.',
      ],
    },
    aiSection(tier),
    {
      heading: 'Service providers',
      paragraphs: [
        'We share information only with providers that run parts of the service for us, and each receives only what its function needs: Vercel (application hosting), Supabase (database hosting in the United States), Google (the Gemini API for AI processing, and sign-in with Google if you use it), Stripe (payments, only if you subscribe) and Resend (transactional email, when enabled). We may also disclose information if the law requires it, to protect against fraud or abuse, or as part of a merger or acquisition, in which case we will tell you before your information becomes subject to a different policy.',
      ],
    },
    {
      heading: 'Chrome Web Store User Data Policy',
      paragraphs: [
        'The use of information received through the ProspectAI Chrome extension adheres to the Chrome Web Store User Data Policy, including the Limited Use requirements. We use that information only to provide and improve the extension’s single purpose, analyzing the website you choose and showing prospecting information about it. We transfer it only as described in this policy to provide that purpose, to comply with the law, to protect against malware, spam, phishing or fraud, or as part of a merger or acquisition. We never use or transfer it for personalized advertising, never sell it to data brokers or other resellers, and never use it to determine creditworthiness or for lending. ProspectAI staff do not read your data except with your permission (for example to answer a support request), for security investigations, or to comply with the law.',
      ],
    },
    {
      heading: 'Retention and deletion',
      items: [
        'Account information, analyses and workspace content are kept while your account exists, so your history stays available to you.',
        'Guest sessions expire 30 days after they start. After that, the page text stored for their analyses is removed automatically during routine maintenance.',
        'Extension sign-in requests expire after 10 minutes, access tokens after 1 hour, and extension sessions must be renewed by signing in again after 30 days. Web sessions last 7 days.',
        'Rate-limit records are deleted automatically shortly after their time window ends, and used or expired verification and password reset tokens are deleted automatically.',
        'Support messages are deleted automatically one year after they are sent.',
        'To delete your account and its workspace data, or to get a copy of it, send a request through the contact page from the email address on the account. We confirm the request with that address before acting on it, and tell you when it is done.',
      ],
    },
    {
      heading: 'Security',
      paragraphs: [
        'All connections to ProspectAI use HTTPS. Passwords are stored only as salted scrypt hashes, and session and extension tokens only as one-way hashes. Extension sign-in uses a PKCE authorization flow that releases sign-in codes only to the published ProspectAI extension. The extension requests only the permissions it needs and runs only code packaged with it. Website content is treated as untrusted input. No method of transmission or storage is completely secure, but we work to protect your information and will notify you of a breach where the law requires it.',
      ],
    },
    {
      heading: 'Your choices and rights',
      paragraphs: [
        'You can ask to access, correct, export or delete your information through the contact page. You can use the extension as a guest without an account, sign out at any time, cancel a paid plan from the billing portal, and uninstall the extension to remove everything it stores in your browser. Depending on where you live, you may have further rights under data protection law, including the right to complain to your local data protection authority.',
      ],
    },
    {
      heading: 'Age requirement',
      paragraphs: [
        'ProspectAI is a business tool for people aged 18 or over. It is not directed to children, and we do not knowingly collect information from anyone under 18.',
      ],
    },
    {
      heading: 'Where information is processed',
      paragraphs: [
        'ProspectAI’s servers and database are in the United States, and our providers may process information in other countries where they operate.',
      ],
    },
    {
      heading: 'Changes to this policy',
      paragraphs: [
        'When we change this policy we update the date at the top of this page. If a change materially affects how we use information already collected, we will tell you in the product or by email before it applies.',
      ],
    },
  ];
}

const termsSections: Section[] = [
  {
    heading: 'The service',
    paragraphs: [
      'ProspectAI analyzes publicly accessible websites that you choose and produces findings, scores, opportunities and outreach drafts. Findings describe what was observed at the time of analysis; they are evidence to investigate, not guarantees that a business needs a service.',
    ],
  },
  {
    heading: 'Your responsibilities',
    items: [
      'Analyze only websites you are permitted to access, and respect the website owner’s terms.',
      'Review AI-assisted content before use. You are responsible for the messages you send and for complying with the email, marketing and privacy laws that apply to your outreach.',
      'Keep your credentials secure and do not share accounts beyond your plan.',
      'Do not use the service to probe private networks, overload websites, or circumvent usage limits.',
      'You must be at least 18 years old to use ProspectAI.',
    ],
  },
  {
    heading: 'AI features',
    paragraphs: [
      'Business summaries and pitch drafts are produced with Google Gemini, as described in the privacy policy. AI features may be unavailable in some regions or when the provider is busy; analyses then show evidence and rule-based scores without AI text.',
    ],
  },
  {
    heading: 'Plans, billing and cancellation',
    paragraphs: [
      'Paid plans renew automatically each billing period until canceled. You can cancel from the billing portal in your workspace; access to paid features continues until the end of the current period. Monthly analysis allowances reset at the start of each calendar month (UTC).',
    ],
  },
  {
    heading: 'Availability and changes',
    paragraphs: [
      'Analyses depend on third-party websites and providers and can fail or return partial results. We may change or discontinue features and will give reasonable notice of material changes to these terms.',
    ],
  },
];

export function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const sections = kind === 'privacy' ? privacySections(aiDataTier()) : termsSections;
  const email = supportEmail();
  return (
    <main className="page legal">
      <h1>{kind === 'privacy' ? 'Privacy policy' : 'Terms of service'}</h1>
      <p className="legal-updated">Last updated {POLICY_LAST_UPDATED}</p>
      {sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.items && (
            <ul>
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </section>
      ))}
      <section>
        <h2>Contact</h2>
        <p>
          For questions about this {kind === 'privacy' ? 'policy' : 'agreement'} or a privacy
          request, use the <Link href="/contact">contact form</Link>
          {email ? (
            <>
              {' '}
              or email <a href={`mailto:${email}`}>{email}</a>
            </>
          ) : null}
          .
        </p>
      </section>
    </main>
  );
}
