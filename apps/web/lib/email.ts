import { loadEmailEnvironment } from '@prospectai/config';
import { AppError, createLogger } from '@prospectai/shared';

const logger = createLogger('transactional-email');

function maskedAddress(email: string) {
  const [local = '', domain = ''] = email.split('@');
  return `${local.slice(0, 1)}***@${domain}`;
}

export interface EmailAttachment {
  filename: string;
  content: Uint8Array;
}

export interface OutgoingEmail {
  to: string;
  subject: string;
  text: string;
  replyTo?: string | undefined;
  attachments?: EmailAttachment[] | undefined;
}

export async function sendTransactionalEmail(input: OutgoingEmail) {
  const environment = loadEmailEnvironment();
  const useDevelopment =
    environment.EMAIL_PROVIDER === 'development' ||
    (environment.EMAIL_PROVIDER === 'auto' && !environment.RESEND_API_KEY);
  if (useDevelopment) {
    if (environment.NODE_ENV === 'production')
      throw new AppError('EMAIL_UNAVAILABLE', 'Transactional email is not configured.', 503);
    logger.info('development_email_captured', {
      recipient: maskedAddress(input.to),
      subject: input.subject,
      delivered: false,
    });
    return { delivered: false, adapter: 'development' as const };
  }
  if (!environment.RESEND_API_KEY)
    throw new AppError('EMAIL_UNAVAILABLE', 'Transactional email is not configured.', 503);
  return deliverWithResend(environment.RESEND_API_KEY, environment.EMAIL_FROM, input);
}

/**
 * Sends an email to someone outside the workspace (for example a prospect receiving a report).
 *
 * Unlike account emails this never silently "captures" the message when Resend is missing,
 * because the user would believe the client received it. Only an explicit
 * EMAIL_PROVIDER=development outside production captures the message for local testing.
 */
export async function sendClientEmail(input: OutgoingEmail) {
  const environment = loadEmailEnvironment();
  if (environment.EMAIL_PROVIDER === 'development' && environment.NODE_ENV !== 'production') {
    logger.info('development_client_email_captured', {
      recipient: maskedAddress(input.to),
      subject: input.subject,
      attachments: input.attachments?.length ?? 0,
      delivered: false,
    });
    return { delivered: false, adapter: 'development' as const };
  }
  if (!clientEmailConfigured(environment))
    throw new AppError(
      'EMAIL_UNAVAILABLE',
      'Email sending is not set up yet. Add RESEND_API_KEY and EMAIL_FROM to the server environment, or download the PDF and send it yourself.',
      503,
    );
  return deliverWithResend(environment.RESEND_API_KEY!, environment.EMAIL_FROM, input);
}

/** True when a client email would actually be delivered (or captured in explicit dev mode). */
export function clientEmailConfigured(environment = loadEmailEnvironment()) {
  if (environment.EMAIL_PROVIDER === 'development' && environment.NODE_ENV !== 'production')
    return true;
  // The schema default sender is a placeholder on a non-routable domain; Resend rejects it.
  return Boolean(environment.RESEND_API_KEY) && !environment.EMAIL_FROM.endsWith('.local');
}

async function deliverWithResend(apiKey: string, from: string, input: OutgoingEmail) {
  let response: Response;
  try {
    response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(input.attachments?.length ? 30_000 : 10_000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        text: input.text,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
        ...(input.attachments?.length
          ? {
              attachments: input.attachments.map((attachment) => ({
                filename: attachment.filename,
                content: Buffer.from(attachment.content).toString('base64'),
              })),
            }
          : {}),
      }),
    });
  } catch {
    throw new AppError('EXTERNAL_SERVICE_ERROR', 'Transactional email delivery failed.', 502);
  }
  if (!response.ok) {
    logger.warn('resend_delivery_rejected', {
      status: response.status,
      detail: (await response.text().catch(() => '')).slice(0, 300),
    });
    throw new AppError('EXTERNAL_SERVICE_ERROR', 'Transactional email delivery failed.', 502);
  }
  return { delivered: true, adapter: 'resend' as const };
}
