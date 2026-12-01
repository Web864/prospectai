'use client';

import { Check, FileText, Globe2, Pause, Play, ScanSearch, Sparkles } from 'lucide-react';
import { useState } from 'react';

const findings = [
  { category: 'Conversion', severity: 'High', title: 'No clear conversion action detected' },
  { category: 'Mobile', severity: 'High', title: 'Mobile viewport configuration is missing' },
  { category: 'Accessibility', severity: 'Medium', title: 'Images lack alternative text' },
  { category: 'SEO', severity: 'Medium', title: 'Meta description is missing' },
] as const;

const pages = ['/', '/services', '/about', '/contact'] as const;

/**
 * The hero's signature visual: one analysis played as a short loop. A URL is entered, a few
 * public pages are crawled, evidence-backed findings appear, the opportunity score settles and a
 * pitch draft is written from the findings.
 *
 * It is pure CSS animation (see components/site-home.css). Every element is in the DOM from the
 * first paint, so there is no layout shift, and under prefers-reduced-motion the final frame is
 * shown statically. The pause control satisfies WCAG 2.2.2 for content that moves for more than
 * five seconds.
 */
export function HomeHeroDemo() {
  const [paused, setPaused] = useState(false);
  return (
    <figure className={`ph-demo${paused ? ' is-paused' : ''}`}>
      <figcaption className="ph-sr">
        Illustrative example of a ProspectAI analysis for a fictional website, from crawl to
        findings, opportunity score and pitch draft.
      </figcaption>
      <div className="ph-demo-glow" aria-hidden="true" />
      <div className="ph-window" aria-hidden="true">
        <div className="ph-window-bar">
          <span className="ph-lights">
            <i />
            <i />
            <i />
          </span>
          <span className="ph-url">
            <Globe2 size={13} />
            <span className="ph-url-text">
              <span>brightsmile-dental.example</span>
            </span>
            <span className="ph-caret" />
          </span>
          <span className="ph-chip-example">Example</span>
        </div>

        <div className="ph-window-body">
          <div className="ph-crawl">
            <div className="ph-crawl-head">
              <ScanSearch size={14} />
              <span>Crawling public pages</span>
              <span className="ph-crawl-done">
                <Check size={12} /> 4 pages
              </span>
            </div>
            <div className="ph-progress">
              <span />
            </div>
            <ul className="ph-pages">
              {pages.map((page) => (
                <li key={page}>{page}</li>
              ))}
            </ul>
          </div>

          <div className="ph-findings">
            <div className="ph-findings-head">
              <span>Evidence-backed findings</span>
              <span>4 of 11</span>
            </div>
            <ul>
              {findings.map((finding) => (
                <li key={finding.title} className={`ph-finding ph-sev-${finding.severity}`}>
                  <span className="ph-finding-cat">{finding.category}</span>
                  <strong>{finding.title}</strong>
                  <span className="ph-finding-sev">{finding.severity}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="ph-score">
            <div className="ph-dial">
              <svg viewBox="0 0 120 120" className="ph-ring">
                <circle cx="60" cy="60" r="50" className="ph-ring-track" />
                <circle cx="60" cy="60" r="50" className="ph-ring-value" pathLength={100} />
              </svg>
              <div className="ph-score-text">
                <strong>
                  <span className="ph-score-num">72</span>
                </strong>
                <small>Opportunity</small>
              </div>
            </div>
            <p>Rule-based score from severity and commercial relevance</p>
          </div>

          <div className="ph-pitch">
            <div className="ph-pitch-head">
              <Sparkles size={13} /> Pitch draft
              <span>
                <FileText size={12} /> PDF ready
              </span>
            </div>
            <p className="ph-pitch-line">
              <span>Hi there, I opened brightsmile-dental.example on my phone</span>
            </p>
            <p className="ph-pitch-line">
              <span>and couldn&apos;t find a way to book. A clear booking button and a</span>
            </p>
            <p className="ph-pitch-line">
              <span>mobile layout could turn more visits into appointments.</span>
            </p>
            <span className="ph-review">Review before sending</span>
          </div>
        </div>
      </div>
      <button
        type="button"
        className="ph-demo-toggle"
        onClick={() => setPaused((value) => !value)}
        aria-pressed={paused}
      >
        {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
        {paused ? 'Play animation' : 'Pause animation'}
      </button>
    </figure>
  );
}
