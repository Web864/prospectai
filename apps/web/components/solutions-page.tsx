import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { audiences } from '../lib/product-facts';
import './site-home.css';

export interface SolutionGuide {
  slug: string;
  title: string;
  excerpt: string | null;
}

/** /solutions: one section per audience, plus any keyword landing pages published in /admin. */
export function SolutionsPage({ guides = [] }: { guides?: SolutionGuide[] }) {
  return (
    <main className="pa-home pa-subpage">
      <section className="ph-hero ph-subhero" aria-labelledby="solutions-title">
        <div className="ph-hero-grid" aria-hidden="true" />
        <div className="ph-wrap">
          <p className="ph-eyebrow">
            <span className="ph-pulse" aria-hidden="true" /> Solutions
          </p>
          <h1 id="solutions-title">
            Lead generation for people who <span>sell services</span>
          </h1>
          <p className="ph-lead">
            Web designers, SEO agencies, AI automation consultants and small sales teams use
            ProspectAI to find businesses with a real, visible need, and to open the conversation
            with evidence from the prospect&apos;s own website.
          </p>
          <nav className="ph-jump" aria-label="Jump to a solution">
            {audiences.map((audience) => (
              <a key={audience.id} href={`#${audience.id}`}>
                {audience.short}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {audiences.map((audience, index) => (
        <section
          className={index % 2 === 0 ? 'ph-section' : 'ph-band'}
          id={audience.id}
          aria-labelledby={`${audience.id}-title`}
          key={audience.id}
        >
          <div className="ph-wrap ph-split">
            <div className="ph-head ph-head-left">
              <p className="ph-kicker">{audience.keyword}</p>
              <h2 id={`${audience.id}-title`}>{audience.name}</h2>
              <p>{audience.problem}</p>
              <p className="ph-cats">
                Findings that matter most: <strong>{audience.categories.join(', ')}</strong>
              </p>
            </div>
            <ul className="ph-principles">
              {audience.helps.map((help) => (
                <li className="fx-card" key={help}>
                  <span className="ph-step-icon" aria-hidden="true">
                    <Check size={20} />
                  </span>
                  <p>{help}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      {guides.length > 0 && (
        <section className="ph-section ph-wrap" aria-labelledby="guides-title">
          <div className="ph-head">
            <p className="ph-kicker">Guides</p>
            <h2 id="guides-title">Playbooks by use case</h2>
          </div>
          <ul className="ph-tools">
            {guides.map((guide) => (
              <li key={guide.slug}>
                <Link className="ph-tool ph-guide fx-card" href={`/solutions/${guide.slug}`}>
                  <h3>{guide.title}</h3>
                  {guide.excerpt && <p>{guide.excerpt}</p>}
                  <span className="ph-textlink">
                    Read the guide <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="ph-wrap ph-final" aria-labelledby="solutions-final-title">
        <h2 id="solutions-final-title">See what your next prospect&apos;s website reveals.</h2>
        <p>Run a free analysis, then decide whether the opportunity is worth a message.</p>
        <div className="ph-actions">
          <Link className="ph-btn ph-btn-primary" href="/signup">
            Analyze a website free <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link className="ph-btn ph-btn-onDark" href="/features">
            Explore features
          </Link>
        </div>
      </section>
    </main>
  );
}
