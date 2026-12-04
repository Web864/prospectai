'use client';

import { AlertTriangle, FileText, Send } from 'lucide-react';
import { useEffect, useId, useMemo, useState } from 'react';
import { sendReportDraftResponseSchema, sendReportResultSchema } from '@prospectai/validation';
import { Button } from './design-system';
import { Dialog, useToast } from './interactive-controls';
import { ApiClientError, webApiRequest } from '../lib/web-api';
import './send-report-dialog.css';

type Draft = typeof sendReportDraftResponseSchema._output.data;

const OTHER = 'other';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const greetingFor = (name: string | null | undefined) =>
  name?.trim() ? `Hi ${name.trim().split(/\s+/)[0]},` : 'Hi there,';

export function SendReportDialog({
  analysisId,
  open,
  onOpenChange,
  onSent,
}: {
  analysisId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSent?: () => void;
}) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setDraft(null);
    setLoadError(null);
    webApiRequest(
      `/analyses/${encodeURIComponent(analysisId)}/send-report`,
      sendReportDraftResponseSchema,
    )
      .then((response) => active && setDraft(response.data))
      .catch(
        (error) =>
          active &&
          setLoadError(
            error instanceof ApiClientError ? error.message : 'The report draft could not load.',
          ),
      );
    return () => {
      active = false;
    };
  }, [analysisId, open]);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Send report to client"
      description="Confirm who receives the report and review the message before it is sent."
    >
      {loadError ? (
        <p className="send-report-notice" role="alert">
          {loadError}
        </p>
      ) : !draft ? (
        <p className="muted" role="status">
          Preparing the report and message...
        </p>
      ) : (
        <SendReportForm
          key={draft.analysisId}
          draft={draft}
          onCancel={() => onOpenChange(false)}
          onSent={() => {
            onOpenChange(false);
            onSent?.();
          }}
        />
      )}
    </Dialog>
  );
}

function SendReportForm({
  draft,
  onCancel,
  onSent,
}: {
  draft: Draft;
  onCancel: () => void;
  onSent: () => void;
}) {
  const notify = useToast();
  const ids = { email: useId(), name: useId(), subject: useId(), message: useId() };
  const [choice, setChoice] = useState(draft.recipients[0]?.email ?? OTHER);
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [saveContact, setSaveContact] = useState(true);
  const [subject, setSubject] = useState(draft.subject);
  const [message, setMessage] = useState(draft.message);
  const [confirmed, setConfirmed] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saved = draft.recipients.find((recipient) => recipient.email === choice);
  const recipientEmail = (saved ? saved.email : customEmail).trim().toLowerCase();
  const recipientName = saved ? saved.name : customName.trim() || null;
  const emailValid = emailPattern.test(recipientEmail);
  const greeting = useMemo(() => greetingFor(recipientName), [recipientName]);

  function selectRecipient(email: string) {
    setChoice(email);
    setConfirmed(false);
  }
  // Keep the greeting in step with the chosen recipient unless the user rewrote it.
  useEffect(() => {
    setMessage((current) => {
      const [firstLine, ...rest] = current.split('\n');
      return firstLine && /^Hi [^,\n]{1,60},$/.test(firstLine) && firstLine !== greeting
        ? [greeting, ...rest].join('\n')
        : current;
    });
  }, [greeting]);

  const canSend =
    draft.emailConfigured &&
    emailValid &&
    confirmed &&
    subject.trim().length > 0 &&
    message.trim().length >= 20 &&
    !sending;

  async function send() {
    if (!canSend) return;
    setSending(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/v1/analyses/${encodeURIComponent(draft.analysisId)}/send-report`,
        {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(60_000),
          body: JSON.stringify({
            to: recipientEmail,
            ...(recipientName ? { recipientName } : {}),
            subject: subject.trim(),
            message: message.trim(),
            confirmRecipient: true,
            saveContact: !saved && saveContact,
          }),
        },
      );
      const payload = (await response.json().catch(() => null)) as unknown;
      if (!response.ok) {
        const apiMessage = (payload as { error?: { message?: unknown } } | null)?.error?.message;
        throw new Error(
          typeof apiMessage === 'string' ? apiMessage : 'The report could not be sent.',
        );
      }
      const result = sendReportResultSchema.parse(payload).data;
      notify(result.message, result.delivered ? 'positive' : 'danger');
      onSent();
    } catch (caught) {
      setError(
        caught instanceof Error && caught.name !== 'TimeoutError'
          ? caught.message
          : 'Sending took too long. Check the activity history before trying again.',
      );
    } finally {
      setSending(false);
    }
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(`${subject}\n\n${message}`);
      notify('Message copied');
    } catch {
      notify('The message could not be copied.', 'danger');
    }
  }

  return (
    <form
      className="send-report"
      onSubmit={(event) => {
        event.preventDefault();
        void send();
      }}
    >
      {!draft.emailConfigured && (
        <div className="send-report-notice" role="status">
          <AlertTriangle size={18} aria-hidden="true" />
          <p>
            Email sending is not set up on this server yet, so the report cannot be sent from the
            app. You can still edit and copy the message, download the PDF and send it yourself.
          </p>
        </div>
      )}

      <fieldset className="send-report-recipients">
        <legend>Recipient</legend>
        {draft.recipients.map((recipient) => (
          <label className="send-report-option" key={recipient.contactId ?? recipient.email}>
            <input
              type="radio"
              name="recipient"
              value={recipient.email}
              checked={choice === recipient.email}
              onChange={() => selectRecipient(recipient.email)}
            />
            <span>
              <strong>{recipient.name ?? recipient.email}</strong>
              {recipient.name && <small>{recipient.email}</small>}
            </span>
          </label>
        ))}
        {draft.recipients.length > 0 ? (
          <label className="send-report-option">
            <input
              type="radio"
              name="recipient"
              value={OTHER}
              checked={choice === OTHER}
              onChange={() => selectRecipient(OTHER)}
            />
            <span>
              <strong>Another email address</strong>
            </span>
          </label>
        ) : (
          <p className="muted">No email address is saved for this client yet. Enter one below.</p>
        )}
        {choice === OTHER && (
          <div className="send-report-custom">
            <div className="field">
              <label htmlFor={ids.email}>Email address</label>
              <input
                id={ids.email}
                type="email"
                autoComplete="off"
                value={customEmail}
                aria-invalid={customEmail.length > 0 && !emailValid}
                onChange={(event) => {
                  setCustomEmail(event.target.value);
                  setConfirmed(false);
                }}
                placeholder="name@business.com"
              />
            </div>
            <div className="field">
              <label htmlFor={ids.name}>Contact name (optional)</label>
              <input
                id={ids.name}
                value={customName}
                onChange={(event) => setCustomName(event.target.value)}
                placeholder="Jordan Smith"
              />
            </div>
            <label className="send-report-check">
              <input
                type="checkbox"
                checked={saveContact}
                onChange={(event) => setSaveContact(event.target.checked)}
              />
              Save this contact to the lead
            </label>
          </div>
        )}
      </fieldset>

      <div className="field">
        <label htmlFor={ids.subject}>Subject</label>
        <input
          id={ids.subject}
          value={subject}
          maxLength={200}
          onChange={(event) => setSubject(event.target.value.replace(/[\r\n]/g, ' '))}
        />
      </div>
      <div className="field">
        <label htmlFor={ids.message}>Message</label>
        <textarea
          id={ids.message}
          rows={12}
          maxLength={10_000}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
        <small className="send-report-hint">
          Drafted from this analysis&apos;s findings. Edit anything before sending.
          {draft.replyTo ? ` Replies go to ${draft.replyTo}.` : ''}
        </small>
      </div>

      <div className="send-report-attachment">
        <FileText size={18} aria-hidden="true" />
        <span>{draft.attachmentName}</span>
        <a
          href={`/api/v1/analyses/${encodeURIComponent(draft.analysisId)}/pdf?audience=client`}
          download
        >
          Preview PDF
        </a>
      </div>

      <label className="send-report-check send-report-confirm">
        <input
          type="checkbox"
          checked={confirmed}
          disabled={!emailValid}
          onChange={(event) => setConfirmed(event.target.checked)}
        />
        {emailValid
          ? `Send this report to ${recipientEmail}`
          : 'Choose a valid recipient to confirm'}
      </label>

      {error && (
        <p className="send-report-error" role="alert">
          {error}
        </p>
      )}

      <div className="send-report-actions">
        <Button className="button-secondary" onClick={onCancel}>
          Cancel
        </Button>
        {!draft.emailConfigured && (
          <Button className="button-secondary" onClick={() => void copyMessage()}>
            Copy message
          </Button>
        )}
        <Button type="submit" disabled={!canSend}>
          <Send size={16} aria-hidden="true" />
          {sending ? 'Sending...' : 'Send report'}
        </Button>
      </div>
    </form>
  );
}
