'use client';

import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Download,
  ExternalLink,
  FileSearch,
  Globe2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  actionResponseSchema,
  analysisAcceptedResponseSchema,
  analysisDetailResponseSchema,
  analysisJobProgressResponseSchema,
  leadCreatedResponseSchema,
  pitchCreatedResponseSchema,
} from '@prospectai/validation';
import { Badge, Button, Score, StatePanel } from './design-system';
import { Tabs, ToastProvider, useToast } from './interactive-controls';
import { ResourceFeedback } from './resource-feedback';
import { useApiResource, type ResourceState } from '../lib/use-api-resource';
import { ApiClientError, webApiRequest } from '../lib/web-api';
import { groupFindings, pageLabel } from '../lib/finding-groups';

type AnalysisData = typeof analysisDetailResponseSchema._output.data;

function formatAnalyzedAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(
    date,
  );
}

const terminalStatuses = ['completed', 'partial', 'failed', 'cancelled'] as const;

export function useJobProgress(jobId?: string) {
  const [state, setState] = useState<
    ResourceState<typeof analysisJobProgressResponseSchema._output>
  >(
    jobId
      ? { status: 'loading' }
      : { status: 'error', kind: 'not_found', message: 'No job selected.' },
  );
  useEffect(() => {
    if (!jobId) return;
    let stopped = false;
    let timer: number | undefined;
    async function poll() {
      try {
        const data = await webApiRequest(
          `/analysis-jobs/${encodeURIComponent(jobId!)}`,
          analysisJobProgressResponseSchema,
        );
        if (stopped) return;
        setState({ status: 'success', data });
        if (!terminalStatuses.includes(data.data.status as (typeof terminalStatuses)[number]))
          timer = window.setTimeout(() => void poll(), 1500);
      } catch (error) {
        if (stopped) return;
        const failure =
          error instanceof ApiClientError
            ? error
            : new ApiClientError('request_failed', 'Job progress could not be loaded.');
        setState({ status: 'error', kind: failure.kind, message: failure.message });
      }
    }
    void poll();
    return () => {
      stopped = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [jobId]);
  return state;
}

function AnalysisRecord({ analysisId, jobId }: { analysisId: string; jobId?: string | undefined }) {
  const progress = useJobProgress(jobId);
  const resultAnalysisId =
    progress.status === 'success' ? progress.data.data.analysisId : analysisId;
  const { state, retry } = useApiResource(
    resultAnalysisId === 'pending' ? null : `/analyses/${encodeURIComponent(resultAnalysisId)}`,
    analysisDetailResponseSchema,
  );
  // Give the report its permanent address once the job names it, so a refresh, bookmark or shared
  // link opens the analysis itself instead of a "pending" placeholder.
  useEffect(() => {
    if (resultAnalysisId === 'pending' || !window.location.pathname.endsWith('/pending')) return;
    window.history.replaceState(
      window.history.state,
      '',
      `/app/analysis/${encodeURIComponent(resultAnalysisId)}${window.location.search}`,
    );
  }, [resultAnalysisId]);
  const jobStatus = progress.status === 'success' ? progress.data.data.status : undefined;
  const [clock, setClock] = useState(() => Date.now());
  useEffect(() => {
    if (jobStatus === 'completed' || jobStatus === 'partial') {
      retry();
      // The job is finished, so a refresh should open the stored report rather than re-poll it.
      window.history.replaceState(window.history.state, '', window.location.pathname);
    }
  }, [jobStatus, retry]);
  useEffect(() => {
    if (
      !jobId ||
      (jobStatus && terminalStatuses.includes(jobStatus as (typeof terminalStatuses)[number]))
    )
      return;
    const timer = window.setInterval(() => setClock(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [jobId, jobStatus]);
  if (jobId && progress.status === 'loading')
    return <StatePanel title="Analysis queued">Loading current job progress...</StatePanel>;
  if (jobId && progress.status === 'error')
    return (
      <ResourceFeedback state={progress} retry={() => window.location.reload()}>
        {() => null}
      </ResourceFeedback>
    );
  if (
    jobId &&
    progress.status === 'success' &&
    !terminalStatuses.includes(progress.data.data.status as (typeof terminalStatuses)[number])
  ) {
    const job = progress.data.data;
    return (
      <section className="state-panel" aria-live="polite">
        <Badge>{job.status.replaceAll('_', ' ')}</Badge>
        <h2>Analysis in progress</h2>
        <p>{job.progress}% complete</p>
        <div className="progress-track">
          <span style={{ width: `${job.progress}%` }} />
        </div>
        <p className="muted">
          {job.attempt > 0
            ? `Attempt ${job.attempt} of ${job.maxAttempts}`
            : 'Waiting for a worker'}
          {job.startedAt &&
            ` - Elapsed ${Math.max(0, Math.floor((clock - Date.parse(job.startedAt)) / 1000))}s`}
        </p>
      </section>
    );
  }
  if (
    jobId &&
    progress.status === 'success' &&
    ['failed', 'cancelled'].includes(progress.data.data.status)
  )
    return (
      <StatePanel
        title={progress.data.data.status === 'cancelled' ? 'Analysis canceled' : 'Analysis failed'}
      >
        {progress.data.data.errorMessage ?? 'No results were produced for this analysis.'}
      </StatePanel>
    );
  return (
    <ResourceFeedback
      state={state}
      retry={retry}
      notFoundTitle="Analysis results are not available yet"
    >
      {({ data }) => <AnalysisContent data={data} />}
    </ResourceFeedback>
  );
}

function PitchEditor({
  pitch,
  busy,
  onSave,
}: {
  pitch: (typeof analysisDetailResponseSchema._output.data.pitches)[number];
  busy: boolean;
  onSave: (content: string) => void;
}) {
  const [content, setContent] = useState(pitch.content);
  return (
    <article className="pitch">
      <Badge>{pitch.format}</Badge>
      <textarea
        aria-label={`${pitch.format} pitch`}
        rows={7}
        value={content}
        onChange={(event) => setContent(event.target.value)}
      />
      <Button disabled={busy} onClick={() => onSave(content)}>
        Save pitch
      </Button>
    </article>
  );
}
function AnalysisContent({ data }: { data: AnalysisData }) {
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [pitchList, setPitchList] = useState(data.pitches);
  const [generating, setGenerating] = useState<string | null>(null);
  const [leadId, setLeadId] = useState<string | null>(data.leadId ?? null);
  const [activeTab, setActiveTab] = useState('evidence');
  const aiUnavailable = data.status === 'partial' && data.aiStatus !== 'completed';
  async function generatePitch(opportunityId: string) {
    if (generating) return;
    setGenerating(opportunityId);
    try {
      const result = await webApiRequest('/pitches', pitchCreatedResponseSchema, {
        method: 'POST',
        body: JSON.stringify({ analysisId: data.id, opportunityId }),
        // The provider may fall back to a second model after an overload, so allow for two calls.
        timeoutMs: 75_000,
      });
      setPitchList((current) => [
        { id: result.data.id, format: result.data.format, content: result.data.content },
        ...current,
      ]);
      setActiveTab('pitches');
      notify('Outreach draft created. Nothing has been sent.');
    } catch (error) {
      notify(
        error instanceof ApiClientError ? error.message : 'The pitch could not be generated.',
        'danger',
      );
    } finally {
      setGenerating(null);
    }
  }
  async function saveLead() {
    if (busy || leadId) return;
    setBusy(true);
    try {
      const result = await webApiRequest('/leads', leadCreatedResponseSchema, {
        method: 'POST',
        body: JSON.stringify({ analysisId: data.id, name: data.companyName ?? data.domain }),
      });
      setLeadId(result.data.id);
      notify(result.data.message);
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 409) {
        setLeadId('existing');
        notify('This website is already saved as a lead.');
      } else
        notify(
          error instanceof ApiClientError ? error.message : 'The lead could not be saved.',
          'danger',
        );
    } finally {
      setBusy(false);
    }
  }
  async function exportPdf() {
    if (exporting) return;
    setExporting(true);
    try {
      const response = await fetch(`/api/v1/analyses/${encodeURIComponent(data.id)}/pdf`, {
        credentials: 'same-origin',
        signal: AbortSignal.timeout(30_000),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: { message?: unknown };
        } | null;
        throw new Error(
          typeof payload?.error?.message === 'string'
            ? payload.error.message
            : 'The PDF could not be exported. Please try again.',
        );
      }
      if (!response.headers.get('content-type')?.startsWith('application/pdf'))
        throw new Error('The server returned an invalid PDF response.');
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download =
        response.headers.get('content-disposition')?.match(/filename="([^"]+)"/)?.[1] ??
        'ProspectAI-analysis.pdf';
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify('PDF downloaded');
    } catch (error) {
      notify(
        error instanceof Error ? error.message : 'The PDF could not be exported. Please try again.',
        'danger',
      );
    } finally {
      setExporting(false);
    }
  }
  async function action(path: string, body?: object, method: 'POST' | 'PATCH' = 'POST') {
    if (busy) return;
    setBusy(true);
    try {
      const result = await webApiRequest(path, actionResponseSchema, {
        method,
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      notify(result.data.message);
    } catch (error) {
      notify(
        error instanceof ApiClientError ? error.message : 'The action could not be completed.',
        'danger',
      );
    } finally {
      setBusy(false);
    }
  }
  async function reanalyze() {
    if (busy) return;
    setBusy(true);
    try {
      const result = await webApiRequest('/analyses', analysisAcceptedResponseSchema, {
        method: 'POST',
        headers: { 'Idempotency-Key': crypto.randomUUID() },
        // Re-run the page the user analyzed, not just the domain root.
        body: JSON.stringify({
          url: data.sourceUrl ?? `https://${data.domain}`,
          forceRefresh: true,
        }),
      });
      notify('Re-analysis queued');
      window.location.assign(
        `/app/analysis/${encodeURIComponent(data.id)}?job=${encodeURIComponent(result.data.jobId)}`,
      );
    } catch (error) {
      notify(
        error instanceof ApiClientError ? error.message : 'Re-analysis could not start.',
        'danger',
      );
    } finally {
      setBusy(false);
    }
  }

  const findingGroups = groupFindings(
    data.findings.map((finding) => ({ ...finding, sourceUrl: finding.sourceUrl ?? null })),
  );
  const evidence = findingGroups.length ? (
    <div className="finding-list">
      <p className="finding-list-summary">
        {findingGroups.length} distinct issue{findingGroups.length === 1 ? '' : 's'} from{' '}
        {data.findings.length} page-level observation{data.findings.length === 1 ? '' : 's'}.
      </p>
      {findingGroups.map(({ key, finding, sourceUrls }) => (
        <article className="finding" key={key}>
          <div className="finding-heading">
            <span className="finding-icon" aria-hidden="true">
              <FileSearch size={17} />
            </span>
            <Badge>{finding.category}</Badge>
            {finding.severity && <Badge>{finding.severity}</Badge>}
            {finding.detectionType && <Badge>{finding.detectionType}</Badge>}
            <h3>{finding.title}</h3>
          </div>
          <div className="evidence-chain">
            <div>
              <strong>Evidence</strong>
              <p>{finding.evidence}</p>
            </div>
            <div>
              <strong>Interpretation</strong>
              <p>{finding.interpretation ?? 'Interpretation was not available.'}</p>
            </div>
            {finding.recommendation && (
              <div>
                <strong>Recommendation</strong>
                <p>{finding.recommendation}</p>
              </div>
            )}
          </div>
          {sourceUrls.length > 0 && (
            <div className="finding-sources">
              <span>
                {sourceUrls.length === 1 ? 'Found on' : `Found on ${sourceUrls.length} pages`}
              </span>
              <ul>
                {sourceUrls.map((url) => (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noopener noreferrer" title={url}>
                      {pageLabel(url)}
                      <ExternalLink size={12} aria-hidden="true" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </article>
      ))}
    </div>
  ) : (
    <StatePanel title="No findings available">
      The analysis completed without reliable findings.
    </StatePanel>
  );
  const opportunities = data.opportunities.length ? (
    <div className="detail-stack">
      {data.opportunities.map((opportunity) => (
        <section className="detail-section" key={opportunity.id}>
          <Badge>{Math.round(opportunity.confidence * 100)}% confidence</Badge>
          <h3 className="opportunity-title">
            <Sparkles size={17} aria-hidden="true" />
            {opportunity.title}
          </h3>
          <dl className="data-list">
            <div>
              <dt>Recommended service</dt>
              <dd>{opportunity.serviceCategory}</dd>
            </div>
            <div>
              <dt>Commercial reason</dt>
              <dd>{opportunity.commercialReason}</dd>
            </div>
            <div>
              <dt>Pitch angle</dt>
              <dd>{opportunity.pitchAngle ?? 'Not available'}</dd>
            </div>
          </dl>
          <Button disabled={generating !== null} onClick={() => void generatePitch(opportunity.id)}>
            {generating === opportunity.id ? 'Generating draft...' : 'Generate pitch'}
          </Button>
        </section>
      ))}
    </div>
  ) : (
    <StatePanel title="No service opportunities identified">
      ProspectAI did not find a sufficiently grounded opportunity.
    </StatePanel>
  );
  const pitches = pitchList.length ? (
    <div className="detail-stack">
      <p className="muted">
        Drafts are saved here for review and editing. Nothing is sent from ProspectAI.
      </p>
      {pitchList.map((pitch) => (
        <PitchEditor
          key={pitch.id}
          pitch={pitch}
          busy={busy}
          onSave={(content) => void action(`/pitches/${encodeURIComponent(pitch.id)}`, { content })}
        />
      ))}
    </div>
  ) : (
    <StatePanel title="No generated pitches">
      Generate a pitch from one of the grounded opportunities.
    </StatePanel>
  );

  return (
    <>
      <div className="actions detail-toolbar">
        {['completed', 'partial'].includes(data.status) && (
          <Button
            className="button-secondary"
            disabled={exporting}
            onClick={() => void exportPdf()}
          >
            <Download size={16} aria-hidden="true" />
            {exporting ? 'Exporting...' : 'Export PDF'}
          </Button>
        )}
        <Button className="button-secondary" disabled={busy} onClick={() => void reanalyze()}>
          <RefreshCw size={16} aria-hidden="true" />
          {busy ? 'Working...' : 'Re-analyze'}
        </Button>
        {leadId ? (
          <Link
            className="button button-secondary"
            href={leadId === 'existing' ? '/app/leads' : `/app/leads/${encodeURIComponent(leadId)}`}
          >
            <BookmarkCheck size={16} aria-hidden="true" />
            Saved as lead
          </Link>
        ) : (
          <Button
            disabled={busy || data.opportunities.length === 0}
            onClick={() => void saveLead()}
          >
            <Bookmark size={16} aria-hidden="true" />
            Save as lead
          </Button>
        )}
      </div>
      {data.status === 'partial' && (
        <div className="partial-banner" role="status">
          <span className="partial-icon" aria-hidden="true">
            <AlertTriangle size={20} />
          </span>
          <div>
            <strong>Partial analysis</strong>
            <p>
              <span>Some analysis stages did not complete</span>. Only evidence returned by the API
              is shown.
            </p>
            {data.limitations.map((limitation) => (
              <p key={limitation}>{limitation}</p>
            ))}
          </div>
        </div>
      )}
      <section className="analysis-hero">
        <div className="analysis-company">
          <span className="analysis-site-icon" aria-hidden="true">
            <Globe2 size={26} />
          </span>
          <div>
            <Badge tone={data.status === 'completed' ? 'positive' : 'warning'}>{data.status}</Badge>
            <h2>{data.companyName ?? data.domain}</h2>
            <p className="analysis-meta">
              {data.sourceUrl ? (
                <a href={data.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {data.sourceUrl.replace(/^https?:\/\//, '')}
                </a>
              ) : (
                data.domain
              )}
              {data.analyzedAt && (
                <>
                  {' · '}
                  <time dateTime={data.analyzedAt}>
                    Analyzed {formatAnalyzedAt(data.analyzedAt)}
                  </time>
                </>
              )}
            </p>
            <p>{data.businessSummary ?? 'Business summary unavailable.'}</p>
            {data.coverage && (
              <p>
                Pages discovered: {data.coverage.discovered} | Analyzed: {data.coverage.analyzed} |
                Skipped: {data.coverage.skipped}
              </p>
            )}
          </div>
        </div>
        <div className="scores">
          <Score kind="website" value={data.websiteScore ?? undefined} />
          <Score kind="opportunity" value={data.opportunityScore ?? undefined} />
          <div className="confidence">
            <span>Confidence</span>
            <strong>
              {data.confidence === null ? '--' : `${Math.round(data.confidence * 100)}%`}
            </strong>
            <small>
              {data.confidence !== null && data.confidence >= 0.75 ? 'High' : 'Measured'}
            </small>
            <span className="confidence-track" aria-hidden="true">
              <span style={{ width: `${Math.round((data.confidence ?? 0) * 100)}%` }} />
            </span>
          </div>
        </div>
      </section>
      {aiUnavailable && data.opportunities.length > 0 && (
        <p className="muted analysis-ai-note">
          Pitch drafts use the AI provider, which was unavailable during this analysis. You can
          still try to generate one; if it fails, the message explains why.
        </p>
      )}
      <Tabs
        label="Analysis detail sections"
        activeTab={activeTab}
        onTabChange={setActiveTab}
        items={[
          { id: 'evidence', label: 'Findings & evidence', content: evidence },
          { id: 'opportunities', label: 'Service opportunities', content: opportunities },
          { id: 'pitches', label: 'Generated pitches', content: pitches },
        ]}
      />
    </>
  );
}

export function AnalysisDetailView({
  analysisId,
  jobId,
}: {
  analysisId: string;
  jobId?: string | undefined;
}) {
  return (
    <ToastProvider>
      <AnalysisRecord analysisId={analysisId} jobId={jobId} />
    </ToastProvider>
  );
}
