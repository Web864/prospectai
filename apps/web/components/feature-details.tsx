import Link from 'next/link';
import {
  ArrowRight,
  Calculator,
  Chrome,
  FileText,
  KanbanSquare,
  MessageSquareText,
  Sparkles,
} from 'lucide-react';
import { analysisCategories } from '../lib/product-facts';
import './site-home.css';

const capabilities = [
  {
    id: 'scoring',
    icon: Calculator,
    title: 'Opportunity scoring',
    copy: "Each opportunity is scored from the finding's severity, the confidence in its evidence, its commercial relevance and how well it matches the services in your profile. The rules are fixed and documented, so the same site gets the same score.",
  },
  {
    id: 'ai-interpretation',
    icon: Sparkles,
    title: 'AI-assisted interpretation',
    copy: 'AI explains why a finding may matter to the business, using only the stored evidence. If no AI provider is available, the rule-based findings and scores still work.',
  },
  {
    id: 'pitches',
    icon: MessageSquareText,
    title: 'Pitch drafts',
    copy: 'Turn an analysis into an outreach draft that cites what was found. Edit it, copy it and send it from your own inbox. ProspectAI never sends messages for you.',
  },
  {
    id: 'reports',
    icon: FileText,
    title: 'PDF website audit reports',
    copy: 'Export any analysis as a PDF with its findings, evidence and scores explained, ready to attach to an email or walk through on a call.',
  },
  {
    id: 'leads',
    icon: KanbanSquare,
    title: 'Leads pipeline',
    copy: 'Save a prospect from any analysis, add notes and contacts, and move it through New, Contacted, Qualified, Won or Lost.',
  },
  {
    id: 'chrome-extension',
    icon: Chrome,
    title: 'Chrome extension',
    copy: 'Analyze the business website in your current tab without copying URLs. Connect it to your account and results are saved to your workspace.',
  },
] as const;

/** The detailed half of /features: every check by category and each workspace capability. */
export function FeatureDetails() {
  return (
    <div className="pa-home pa-embedded">
      <section className="ph-section ph-wrap" id="checks" aria-labelledby="checks-detail-title">
        <div className="ph-head">
          <p className="ph-kicker">Website audit checks</p>
          <h2 id="checks-detail-title">Every check, grouped by what you can sell</h2>
          <p>
            ProspectAI crawls a few key public pages of a site and runs the same rules on each. A
            finding is recorded only with the page and the observation that triggered it.
          </p>
        </div>
        <ul className="ph-checks">
          {analysisCategories.map((category) => (
            <li className="ph-check fx-card" key={category.id}>
              <span className="ph-check-name">{category.name}</span>
              <strong>{category.summary}</strong>
              <ul className="ph-check-list">
                {category.checks.map((check) => (
                  <li key={check}>{check}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section className="ph-band" aria-labelledby="capabilities-title">
        <div className="ph-wrap">
          <div className="ph-head">
            <p className="ph-kicker">After the audit</p>
            <h2 id="capabilities-title">From findings to a conversation</h2>
          </div>
          <ul className="ph-tools ph-capabilities">
            {capabilities.map(({ id, icon: Icon, title, copy }) => (
              <li className="ph-tool fx-card" id={id} key={id}>
                <Icon size={24} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{copy}</p>
                {id === 'chrome-extension' && (
                  <Link className="ph-textlink" href="/chrome-extension">
                    About the Chrome extension <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ph-wrap ph-final" aria-labelledby="features-final-title">
        <h2 id="features-final-title">Audit your first prospect&apos;s website free.</h2>
        <p>No credit card. Upgrade only when you need more monthly analyses.</p>
        <div className="ph-actions">
          <Link className="ph-btn ph-btn-primary" href="/signup">
            Start free <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link className="ph-btn ph-btn-onDark" href="/pricing">
            Compare plans
          </Link>
        </div>
      </section>
    </div>
  );
}
