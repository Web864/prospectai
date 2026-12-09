import Link from 'next/link';
import { supportEmail } from '../lib/support';
import { SupportForm } from './support-form';

export function ContactPage() {
  const email = supportEmail();
  return (
    <main className="page legal">
      <h1>Contact ProspectAI</h1>
      <p>
        Questions about the product, a problem with an analysis, billing, or a privacy request
        (access, correction or deletion of your data): send us a message and we will reply by email.
      </p>
      <SupportForm />
      {email && (
        <p>
          You can also email <a href={`mailto:${email}`}>{email}</a>.
        </p>
      )}
      <h2>Before you write</h2>
      <ul>
        <li>
          For a failed or partial analysis, include the website address and the time you ran it.
        </li>
        <li>
          For billing changes and cancellation, the billing portal in your workspace is fastest.
        </li>
        <li>
          For account or data deletion, use the email address on the account so we can confirm the
          request.
        </li>
      </ul>
      <p>
        Looking for answers first? See the <Link href="/faq">FAQ</Link> or{' '}
        <Link href="/how-it-works">how ProspectAI works</Link>.
      </p>
    </main>
  );
}
