'use client';

import { useState, type FormEvent } from 'react';
import { supportTopics, type SupportTopic } from '../lib/support-topics';

type State =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'sent'; reference: string }
  | { kind: 'error'; message: string };

export function SupportForm({ defaultTopic = 'support' }: { defaultTopic?: SupportTopic }) {
  const [state, setState] = useState<State>({ kind: 'idle' });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.kind === 'sending') return;
    const form = new FormData(event.currentTarget);
    setState({ kind: 'sending' });
    try {
      const response = await fetch('/api/v1/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          name: String(form.get('name') ?? ''),
          email: String(form.get('email') ?? ''),
          topic: String(form.get('topic') ?? 'support'),
          message: String(form.get('message') ?? ''),
          company: String(form.get('company') ?? ''),
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        data?: { reference?: string };
        error?: {
          message?: string;
          details?: { issues?: { fieldErrors?: Record<string, string[] | undefined> } };
        };
      } | null;
      if (!response.ok) {
        const issue = Object.values(payload?.error?.details?.issues?.fieldErrors ?? {})
          .flat()
          .find((value): value is string => typeof value === 'string');
        setState({
          kind: 'error',
          message:
            response.status === 429
              ? 'Too many messages from this connection. Try again in an hour.'
              : (issue ?? payload?.error?.message ?? 'Your message could not be sent. Try again.'),
        });
        return;
      }
      setState({ kind: 'sent', reference: payload?.data?.reference ?? '' });
    } catch {
      setState({ kind: 'error', message: 'ProspectAI could not be reached. Try again.' });
    }
  }

  if (state.kind === 'sent')
    return (
      <div className="support-form-done" role="status">
        <h2>Message sent</h2>
        <p>
          Thanks. Your message has reached the ProspectAI team and we will reply to the email
          address you gave.
          {state.reference && state.reference !== 'PA-RECEIVED' && (
            <>
              {' '}
              Your reference is <strong>{state.reference}</strong>.
            </>
          )}
        </p>
      </div>
    );

  return (
    <form className="support-form" onSubmit={submit} noValidate={false}>
      <label className="field">
        Your email
        <input name="email" type="email" autoComplete="email" required maxLength={254} />
      </label>
      <label className="field">
        Name <span className="muted">Optional</span>
        <input name="name" autoComplete="name" maxLength={120} />
      </label>
      <label className="field">
        Topic
        <select name="topic" defaultValue={defaultTopic}>
          {Object.entries(supportTopics).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Message
        <textarea name="message" rows={6} required minLength={10} maxLength={5000} />
      </label>
      <label className="support-form-trap" aria-hidden="true">
        Company
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      {state.kind === 'error' && (
        <p className="support-form-error" role="alert">
          {state.message}
        </p>
      )}
      <p className="support-form-note">
        We use your email and message only to answer this request. See the{' '}
        <a href="/privacy">privacy policy</a>.
      </p>
      <button className="button button-primary" type="submit" disabled={state.kind === 'sending'}>
        {state.kind === 'sending' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
