'use client';

import { AlertTriangle, Ban, Check, Clock3, Globe2, Loader2, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import {
  analysisAcceptedResponseSchema,
  type analysisJobProgressResponseSchema,
} from '@prospectai/validation';
import { ApiClientError, webApiRequest } from '../lib/web-api';

type JobProgress = typeof analysisJobProgressResponseSchema._output.data;

interface Stage {
  label: string;
  hint: string;
  /** Sentence shown under the title while this stage is running. */
  activeCopy: string;
  statuses: readonly string[];
}

export const analysisStages: readonly Stage[] = [
  {
    label: 'Queued',
    hint: 'Reserved and waiting to start',
    activeCopy: 'Your analysis is reserved and will start as soon as a runner picks it up.',
    statuses: ['queued'],
  },
  {
    label: 'Fetch pages',
    hint: 'Homepage plus key pages',
    activeCopy: 'Reading the homepage and up to three linked pages, like a visitor would.',
    statuses: ['validating', 'fetching'],
  },
  {
    label: 'Extract evidence',
    hint: 'SEO, speed, trust, conversion',
    activeCopy: 'Checking each page for SEO, performance, trust and conversion signals.',
    statuses: ['rendering', 'extracting'],
  },
  {
    label: 'Score website',
    hint: 'Weighted, rule-based score',
    activeCopy: 'Turning the evidence into a website score and matching your services.',
    statuses: ['rule_analysis'],
  },
  {
    label: 'Business summary',
    hint: 'AI summary from page text',
    activeCopy: 'Writing a short business summary from what the pages actually say.',
    statuses: ['ai_processing'],
  },
  {
    label: 'Opportunities',
    hint: 'Ranked services to pitch',
    activeCopy: 'Ranking service opportunities and saving the report.',
    statuses: ['opportunity_scoring'],
  },
];

/** A queued job no runner has claimed after this long is probably not going to start by itself. */
export const STALLED_QUEUE_MS = 45_000;
/** A running job whose progress has not moved for this long is taking longer than usual. */
const SLOW_STAGE_MS = 120_000;

export function stageIndexFor(status: string) {
  const index = analysisStages.findIndex((stage) => stage.statuses.includes(status));
  return index === -1 ? 0 : index;
}

function formatDuration(milliseconds: number) {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

function statusLabel(job: JobProgress) {
  if (job.status === 'queued') return 'Queued';
  if (job.status === 'retry_pending') return 'Retry scheduled';
  if (job.status === 'retrying') return `Retrying · attempt ${job.attempt} of ${job.maxAttempts}`;
  return 'Analyzing';
}

export function AnalysisProgress({ job, now }: { job: JobProgress; now: number }) {
  // Older API builds don't send createdAt; fall back to when this page first saw the job.
  const [firstSeen] = useState(() => Date.now());
  const createdAt = job.createdAt ? Date.parse(job.createdAt) : firstSeen;
  const startedAt = job.startedAt ? Date.parse(job.startedAt) : null;
  const waiting = job.status === 'queued';
  const retryPending = job.status === 'retry_pending';
  const retrying = retryPending || job.status === 'retrying';
  const waitedMs = Math.max(0, now - createdAt);
  const elapsedMs = startedAt ? Math.max(0, now - startedAt) : waitedMs;
  const stalled = waiting && waitedMs >= STALLED_QUEUE_MS;
  const slow = !waiting && !retryPending && now - Date.parse(job.updatedAt) >= SLOW_STAGE_MS;
  const current = retryPending ? Math.max(1, stageIndexFor('fetching')) : stageIndexFor(job.status);
  const percent = Math.min(100, Math.max(job.progress, 0));
  // While waiting the stored progress is 0; show a sliver so the bar reads as started.
  const barWidth = waiting ? Math.max(percent, 2) : percent;
  const retryInMs = Date.parse(job.nextAttemptAt) - now;
  const domain = job.domain ?? 'this website';
  const lead = stalled
    ? 'Still waiting for an analysis runner to pick this up.'
    : retryPending
      ? 'The last attempt hit a problem. ProspectAI will try again automatically.'
      : analysisStages[current]!.activeCopy;

  return (
    <section
      className={`analysis-progress${stalled ? ' is-stalled' : ''}`}
      aria-labelledby="analysis-progress-title"
      aria-busy="true"
    >
      <header className="ap-head">
        <span className="ap-site-icon" aria-hidden="true">
          <Globe2 size={22} />
        </span>
        <div className="ap-heading">
          <p className="ap-eyebrow">
            <span className={`ap-pulse${stalled || retrying ? ' is-warning' : ''}`} />
            {statusLabel(job)}
          </p>
          <h2 id="analysis-progress-title">
            Analyzing <span className="ap-domain">{domain}</span>
          </h2>
          <p className="ap-lead" aria-live="polite">
            {lead}
          </p>
        </div>
        <div className="ap-meter">
          <strong>
            {percent}
            <span>%</span>
          </strong>
          <span className="ap-timer">
            <Clock3 size={14} aria-hidden="true" />
            {waiting ? 'Waiting' : 'Elapsed'} {formatDuration(elapsedMs)}
          </span>
        </div>
      </header>

      <div
        className={`ap-bar${waiting ? ' is-waiting' : ''}`}
        role="progressbar"
        aria-label="Analysis progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${percent}% · ${analysisStages[current]!.label}`}
      >
        <span style={{ width: `${barWidth}%` }} />
      </div>

      <ol className="ap-steps" aria-label="Analysis stages">
        {analysisStages.map((stage, index) => {
          const state = index < current ? 'done' : index === current ? 'active' : 'upcoming';
          return (
            <li key={stage.label} className={`ap-step is-${state}`}>
              <span className="ap-step-marker" aria-hidden="true">
                {state === 'done' ? (
                  <Check size={14} strokeWidth={3} />
                ) : state === 'active' ? (
                  <Loader2 size={14} strokeWidth={2.5} className="ap-spin" />
                ) : (
                  index + 1
                )}
              </span>
              <span className="ap-step-text">
                <span className="ap-step-label">
                  {stage.label}
                  <span className="sr-only">
                    {state === 'done' ? ' (done)' : state === 'active' ? ' (in progress)' : ''}
                  </span>
                </span>
                <span className="ap-step-hint">{stage.hint}</span>
              </span>
            </li>
          );
        })}
      </ol>

      {stalled && (
        <div className="ap-notice" role="status">
          <span className="ap-notice-icon" aria-hidden="true">
            <AlertTriangle size={18} />
          </span>
          <div>
            <p className="ap-notice-title">
              No runner has started this analysis after {formatDuration(waitedMs)}
            </p>
            <p>
              Analyses usually start within a few seconds. Your analysis credit is reserved and
              nothing is lost: it starts the moment the analysis service is available. If this keeps
              happening, the background analysis service needs attention.
            </p>
            <div className="ap-notice-actions">
              <button type="button" className="button" onClick={() => window.location.reload()}>
                <RefreshCw size={15} aria-hidden="true" /> Check again
              </button>
              <Link className="button button-secondary" href="/app">
                Back to workspace
              </Link>
            </div>
          </div>
        </div>
      )}

      {retrying && (
        <div className="ap-notice is-info" role="status">
          <span className="ap-notice-icon" aria-hidden="true">
            <RefreshCw size={18} />
          </span>
          <div>
            <p className="ap-notice-title">
              {retryPending
                ? `Attempt ${job.attempt} of ${job.maxAttempts} didn't finish${
                    retryInMs > 1000
                      ? ` · retrying in ${formatDuration(retryInMs)}`
                      : ' · retrying now'
                  }`
                : `Retrying · attempt ${job.attempt} of ${job.maxAttempts}`}
            </p>
            {job.errorMessage && <p>{job.errorMessage}</p>}
          </div>
        </div>
      )}

      {slow && (
        <p className="ap-slow" role="status">
          This step is taking longer than usual. Slow websites can take a couple of minutes; the
          page updates on its own.
        </p>
      )}

      <div className="ap-preview" aria-hidden="true">
        <p className="ap-preview-label">Your report is being prepared</p>
        <div className="ap-preview-hero">
          <div className="ap-skel-group">
            <span className="ap-skel ap-skel-pill" />
            <span className="ap-skel ap-skel-title" />
            <span className="ap-skel ap-skel-line" />
            <span className="ap-skel ap-skel-line is-short" />
          </div>
          <div className="ap-preview-scores">
            {['Website score', 'Opportunity', 'Confidence'].map((label) => (
              <div className="ap-preview-score" key={label}>
                <span className="ap-skel ap-skel-ring" />
                <span className="ap-preview-score-label">{label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="ap-preview-tabs">
          {['Findings & evidence', 'Service opportunities', 'Generated pitches'].map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        {[0, 1, 2].map((row) => (
          <div className="ap-preview-row" key={row}>
            <span className="ap-skel ap-skel-icon" />
            <div className="ap-skel-group">
              <span className="ap-skel ap-skel-line is-mid" />
              <span className="ap-skel ap-skel-line" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Terminal failure or cancellation: say what happened and offer a one-click retry. */
export function AnalysisStopped({
  job,
  retryUrl,
}: {
  job: JobProgress;
  retryUrl?: string | null | undefined;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const cancelled = job.status === 'cancelled';
  const target = retryUrl ?? (job.domain ? `https://${job.domain}` : null);
  async function retry() {
    if (busy || !target) return;
    setBusy(true);
    setError('');
    try {
      const result = await webApiRequest('/analyses', analysisAcceptedResponseSchema, {
        method: 'POST',
        headers: { 'Idempotency-Key': crypto.randomUUID() },
        body: JSON.stringify({ url: target, forceRefresh: true }),
      });
      window.location.assign(
        `/app/analysis/${encodeURIComponent(result.data.analysisId ?? job.analysisId)}?job=${encodeURIComponent(result.data.jobId)}`,
      );
    } catch (failure) {
      setError(
        failure instanceof ApiClientError ? failure.message : 'The analysis could not start.',
      );
      setBusy(false);
    }
  }
  return (
    <section className="analysis-progress is-stopped" aria-labelledby="analysis-stopped-title">
      <header className="ap-head">
        <span className={`ap-site-icon${cancelled ? '' : ' is-danger'}`} aria-hidden="true">
          {cancelled ? <Ban size={22} /> : <AlertTriangle size={22} />}
        </span>
        <div className="ap-heading">
          <p className={`ap-eyebrow${cancelled ? '' : ' is-danger'}`}>
            {cancelled ? 'Canceled' : `Failed after ${job.attempt} of ${job.maxAttempts} attempts`}
          </p>
          <h2 id="analysis-stopped-title">
            {cancelled ? 'Analysis canceled' : "We couldn't analyze"}{' '}
            {!cancelled && <span className="ap-domain">{job.domain ?? 'this website'}</span>}
          </h2>
          <p className="ap-lead">
            {job.errorMessage ?? 'No results were produced for this analysis.'}{' '}
            {!cancelled && 'Failed analyses do not count toward your allowance.'}
          </p>
          {error && (
            <p className="ap-error" role="alert">
              {error}
            </p>
          )}
          <div className="ap-notice-actions">
            {target && (
              <button type="button" className="button" disabled={busy} onClick={() => void retry()}>
                <RefreshCw size={15} aria-hidden="true" /> {busy ? 'Starting...' : 'Try again'}
              </button>
            )}
            <Link className="button button-secondary" href="/app/research">
              Analyze another website
            </Link>
          </div>
        </div>
      </header>
    </section>
  );
}
