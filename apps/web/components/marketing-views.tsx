import {
  BriefcaseBusiness,
  ChevronDown,
  FileSearch,
  Globe2,
  PenLine,
  ScanSearch,
  Target,
  UserRoundPlus,
} from 'lucide-react';

export const prospectWorkflow = [
  ['Enter Website', 'Analyze any company domain with one click.'],
  ['AI Research', 'We scan their website, tech stack, content and market signals.'],
  ['Detect Needs', 'Find what’s missing, outdated or under-optimized.'],
  ['Match Opportunity', 'Get tailored service recommendations.'],
  ['Review Insights', 'See evidence, scores and reasoning.'],
  ['Generate Pitch', 'Create personalized outreach, grounded in real data.'],
  ['Go to Market', 'Copy, edit and send with confidence.'],
] as const;

const workflowIcons = [
  Globe2,
  ScanSearch,
  FileSearch,
  Target,
  BriefcaseBusiness,
  PenLine,
  UserRoundPlus,
];

/**
 * Public FAQ. Each answer opens with a one-sentence direct answer (the part answer engines quote),
 * then the detail. Facts must match lib/product-facts.ts and the Chrome extension manifest.
 */
export const prospectFaqQuestions = [
  [
    'What is ProspectAI?',
    'ProspectAI is a website audit tool for client prospecting: an AI-powered opportunity intelligence platform that turns public website evidence into service opportunities and grounded outreach ideas. Freelancers, agencies and sales teams use it to decide which businesses to pitch and what to say.',
  ],
  [
    'What does a ProspectAI website audit check?',
    'It checks technical, SEO, performance, mobile, accessibility, conversion, content and trust signals on a few key public pages of a site. Every finding is recorded with the page and the observation that triggered it; the full list is on the features page.',
  ],
  [
    'What types of businesses can I analyze?',
    'Most public business websites, in any industry, as long as the site can be reached from the public web without a login.',
  ],
  [
    'How does the opportunity scoring work?',
    'The opportunity score is calculated by transparent rules from the findings, weighted by category. It helps you prioritize prospects without treating every finding as a buying signal, and AI does not change the score.',
  ],
  [
    'Is there a ProspectAI Chrome extension?',
    'Yes. The free ProspectAI Chrome extension audits the business website in your current tab when you click Analyze, without copying URLs. It has no content scripts and reads the tab address only when you open it.',
  ],
  [
    'Does ProspectAI use AI?',
    'Yes, for writing, not for scoring. Google Gemini drafts business summaries and pitches from public website text with contact details removed, and you review every draft before sending. Findings and scores come from rules.',
  ],
  [
    'Can I use this for multiple industries?',
    'Yes. ProspectAI is designed to support freelancers, agencies, consultants and small sales teams working across different industries and service categories.',
  ],
  [
    'Do you offer a free plan?',
    'Yes. The free plan includes a monthly allowance of website analyses with no credit card, and you can try a few analyses as a guest before creating an account.',
  ],
] as const;

export function HowItWorksView() {
  return (
    <section className="workflow" aria-labelledby="workflow-heading">
      <div className="section-title">
        <h2 id="workflow-heading">From a live website to a qualified lead</h2>
        <p className="muted">
          ProspectAI is a Prospect Opportunity Intelligence platform. It turns website evidence into
          a service recommendation and an editable sales pitch, without confusing an audit finding
          for a buying signal.
        </p>
      </div>
      <ol>
        {prospectWorkflow.map(([title, copy], index) => {
          const Icon = workflowIcons[index] ?? ScanSearch;
          return (
            <li key={title} tabIndex={0} aria-label={`Step ${index + 1}: ${title}`}>
              <div className="workflow-marker" aria-hidden="true">
                <span>{index + 1}</span>
                <Icon size={18} />
              </div>
              <div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function FaqView() {
  return (
    <section className="faq" aria-labelledby="faq-heading">
      <h2 className="sr-only" id="faq-heading">
        ProspectAI frequently asked questions
      </h2>
      {prospectFaqQuestions.map(([question, answer]) => (
        <details key={question}>
          <summary>
            <span>{question}</span>
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          <p>{answer}</p>
        </details>
      ))}
    </section>
  );
}
