import Link from 'next/link';
import {
  ArrowRight,
  Calculator,
  Chrome,
  ClipboardCheck,
  FileText,
  Globe2,
  KanbanSquare,
  ListChecks,
  MessageSquareText,
  ScanSearch,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { HomeHeroDemo } from './home-hero-demo';
import { analysisCategories, audiences, planAllowances } from '../lib/product-facts';
import './site-home.css';

const workflow = [
  {
    icon: Globe2,
    title: 'Analyze a website',
    copy: 'Paste a business URL in the workspace, or run the Chrome extension on the site you are viewing.',
  },
  {
    icon: ScanSearch,
    title: 'Review the evidence',
    copy: 'ProspectAI crawls a few key public pages and records each finding with the page and the observation behind it.',
  },
  {
    icon: Calculator,
    title: 'Prioritize the opportunity',
    copy: 'Transparent rules turn severity and commercial relevance into an opportunity score, so you know where to start.',
  },
  {
    icon: MessageSquareText,
    title: 'Pitch and track',
    copy: 'Draft a pitch from the findings, export a PDF report, and move the prospect through your leads pipeline.',
  },
] as const;

const principles = [
  {
    icon: ClipboardCheck,
    title: 'Evidence before opinion',
    copy: 'Findings come from rules run against the crawled pages. Each one shows what was observed and where.',
  },
  {
    icon: Calculator,
    title: 'Scores you can explain',
    copy: 'The opportunity score is calculated, not guessed by AI, so you can tell a prospect exactly why you reached out.',
  },
  {
    icon: UserCheck,
    title: 'You stay in control',
    copy: 'AI helps interpret findings and draft a pitch. Nothing is sent for you, and every draft is yours to edit.',
  },
] as const;

const questions = [
  [
    'What does ProspectAI check on a website?',
    'It runs technical, SEO, performance, mobile, accessibility, conversion, trust and content checks on a few key public pages and stores the evidence for each finding.',
  ],
  [
    'Does a finding mean the business will buy?',
    'No. A finding is evidence worth a closer look, not proof of a need. Open the page behind it and confirm it before you reach out.',
  ],
  [
    'Can I try it for free?',
    'Yes. The Free plan includes a monthly allowance of website analyses, and you can upgrade from your workspace when prospecting works.',
  ],
] as const;

export function Homepage() {
  const plans = planAllowances();
  return (
    <main className="pa-home" id="top">
      <section className="ph-hero" aria-labelledby="home-title">
        <div className="ph-hero-grid" aria-hidden="true" />
        <div className="ph-wrap ph-hero-layout">
          <div className="ph-hero-copy">
            <p className="ph-eyebrow">
              <span className="ph-pulse" aria-hidden="true" /> Website audits for client prospecting
            </p>
            <h1 id="home-title">
              Turn any business website into <span>a reason to reach out.</span>
            </h1>
            <p className="ph-lead">
              ProspectAI audits a prospect&apos;s website, scores the sales opportunity with
              transparent rules and drafts a pitch from the evidence. Built for freelancers,
              agencies and consultants who sell web, SEO and automation services.
            </p>
            <div className="ph-actions">
              <Link className="ph-btn ph-btn-primary" href="/signup">
                Analyze a website free <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link className="ph-btn ph-btn-ghost" href="/how-it-works">
                See how it works
              </Link>
            </div>
            <ul className="ph-proof" aria-label="Plan highlights">
              <li>
                <ShieldCheck size={15} aria-hidden="true" /> {plans.free} free analyses a month
              </li>
              <li>
                <ShieldCheck size={15} aria-hidden="true" /> Every finding shows its evidence
              </li>
              <li>
                <ShieldCheck size={15} aria-hidden="true" /> You review every pitch
              </li>
            </ul>
          </div>
          <HomeHeroDemo />
        </div>
      </section>

      <section className="ph-section ph-wrap" aria-labelledby="checks-title">
        <div className="ph-head">
          <p className="ph-kicker">What gets checked</p>
          <h2 id="checks-title">A website audit built for sales conversations</h2>
          <p>
            Eight categories of checks, each chosen because it points to a service you can sell.
            Every finding is stored with its page and evidence.
          </p>
        </div>
        <ul className="ph-checks">
          {analysisCategories.map((category) => (
            <li className="ph-check fx-card" key={category.id}>
              <span className="ph-check-name">{category.name}</span>
              <strong>{category.summary}</strong>
              <span className="ph-check-example">{category.checks[0]}</span>
            </li>
          ))}
        </ul>
        <Link className="ph-textlink" href="/features">
          See every feature and check <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>

      <section className="ph-band" aria-labelledby="workflow-title">
        <div className="ph-wrap">
          <div className="ph-head">
            <p className="ph-kicker">How it works</p>
            <h2 id="workflow-title">From URL to pitch in four steps</h2>
          </div>
          <ol className="ph-steps">
            {workflow.map(({ icon: Icon, title, copy }, index) => (
              <li className="ph-step fx-card" key={title}>
                <span className="ph-step-num">0{index + 1}</span>
                <span className="ph-step-icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ol>
          <Link className="ph-textlink" href="/how-it-works">
            Walk through an analysis <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="ph-section ph-wrap ph-split" aria-labelledby="principles-title">
        <div className="ph-head ph-head-left">
          <p className="ph-kicker">Why it is credible</p>
          <h2 id="principles-title">Outreach your prospects can verify</h2>
          <p>
            Prospects ignore guesses. They answer when you show them something true about their own
            website. ProspectAI is built around that.
          </p>
        </div>
        <ul className="ph-principles">
          {principles.map(({ icon: Icon, title, copy }) => (
            <li className="fx-card" key={title}>
              <span className="ph-step-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="ph-section ph-section-tight ph-wrap" aria-labelledby="tools-title">
        <div className="ph-tools">
          <article className="ph-tool fx-card">
            <Chrome size={24} aria-hidden="true" />
            <h3 id="tools-title">Chrome extension</h3>
            <p>
              Analyze the business site you already have open. Signed in, results are saved to your
              workspace.
            </p>
            <Link className="ph-textlink" href="/features#chrome-extension">
              About the extension <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </article>
          <article className="ph-tool fx-card">
            <FileText size={24} aria-hidden="true" />
            <h3>PDF website audit reports</h3>
            <p>Export any analysis as a PDF to attach to outreach or bring to a discovery call.</p>
            <Link className="ph-textlink" href="/features#reports">
              About reports <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </article>
          <article className="ph-tool fx-card">
            <KanbanSquare size={24} aria-hidden="true" />
            <h3>Leads pipeline</h3>
            <p>Save prospects and track them from new to contacted, qualified, won or lost.</p>
            <Link className="ph-textlink" href="/features#leads">
              About leads <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </article>
        </div>
      </section>

      <section className="ph-band" aria-labelledby="audience-title">
        <div className="ph-wrap">
          <div className="ph-head">
            <p className="ph-kicker">Who it is for</p>
            <h2 id="audience-title">Prospecting for people who sell services</h2>
          </div>
          <ul className="ph-audiences">
            {audiences.map((audience) => (
              <li key={audience.id}>
                <Link className="ph-audience fx-card" href={`/solutions#${audience.id}`}>
                  <span className="ph-check-name">{audience.short}</span>
                  <strong>{audience.keyword}</strong>
                  <span className="ph-audience-cats">{audience.categories.join(' · ')}</span>
                  <ArrowRight className="ph-audience-arrow" size={18} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ph-section ph-wrap ph-split" aria-labelledby="pricing-title">
        <div className="ph-head ph-head-left">
          <p className="ph-kicker">Pricing</p>
          <h2 id="pricing-title">Start free. Upgrade when it works.</h2>
          <p>
            Plans differ by monthly website analyses. No credit card is needed for the Free plan.
          </p>
          <Link className="ph-btn ph-btn-ghost" href="/pricing">
            Compare plans
          </Link>
        </div>
        <ul className="ph-plans" aria-label="Monthly analysis allowances">
          {(
            [
              ['Free', plans.free],
              ['Pro', plans.pro],
              ['Agency', plans.agency],
            ] as const
          ).map(([name, count]) => (
            <li className="fx-card" key={name}>
              <span>{name}</span>
              <strong>{count}</strong>
              <small>analyses / month</small>
            </li>
          ))}
        </ul>
      </section>

      <section className="ph-section ph-wrap ph-split" aria-labelledby="faq-title">
        <div className="ph-head ph-head-left">
          <p className="ph-kicker">Good to know</p>
          <h2 id="faq-title">Questions, answered plainly</h2>
          <Link className="ph-textlink" href="/faq">
            Read the full FAQ <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="ph-faq">
          {questions.map(([question, answer], index) => (
            <details key={question} open={index === 0}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="ph-wrap ph-final" aria-labelledby="final-title">
        <ListChecks size={28} aria-hidden="true" />
        <h2 id="final-title">Your next client&apos;s website is already telling you why.</h2>
        <p>Run your first analysis in minutes and see what it finds.</p>
        <Link className="ph-btn ph-btn-primary" href="/signup">
          Start free <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}
