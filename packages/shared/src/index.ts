import { randomUUID } from 'node:crypto';
export { analysisLimitations } from './analysis-limitations';

export const errorCodes = [
  'UNAUTHENTICATED',
  'FORBIDDEN',
  'NOT_FOUND',
  'VALIDATION_ERROR',
  'CONFLICT',
  'RATE_LIMITED',
  'USAGE_LIMIT_REACHED',
  'GUEST_TRIAL_EXHAUSTED',
  'GUEST_SESSION_INVALID',
  'GUEST_SESSION_EXPIRED',
  'GUEST_CONVERSION_FAILED',
  'AUTH_HANDOFF_EXPIRED',
  'AUTH_HANDOFF_INVALID',
  'AUTH_EXPIRED',
  'SESSION_REVOKED',
  'INVALID_URL',
  'UNSUPPORTED_URL',
  'PRIVATE_NETWORK_BLOCKED',
  'WEBSITE_UNREACHABLE',
  'WEBSITE_BLOCKED_CRAWLER',
  'ANALYSIS_TIMEOUT',
  'ANALYSIS_FAILED',
  'AI_UNAVAILABLE',
  'BACKEND_UNAVAILABLE',
  'PAYMENT_REQUIRED',
  'EMAIL_UNAVAILABLE',
  'EXTENSION_VERSION_UNSUPPORTED',
  'VERSION_UNSUPPORTED',
  'ANALYSIS_UNAVAILABLE',
  'EXTERNAL_SERVICE_ERROR',
  'INTERNAL_ERROR',
] as const;
export type ErrorCode = (typeof errorCodes)[number];

export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly status: number,
    public readonly details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function errorEnvelope(error: AppError, requestId: string = randomUUID()) {
  return { error: { code: error.code, message: error.message, requestId, details: error.details } };
}

export interface Logger {
  info(event: string, fields?: Record<string, unknown>): void;
  warn(event: string, fields?: Record<string, unknown>): void;
  error(event: string, fields?: Record<string, unknown>): void;
}

const redact = (fields: Record<string, unknown> = {}) =>
  Object.fromEntries(
    Object.entries(fields).map(([key, value]) =>
      /token|secret|password|authorization|cookie|api.?key/i.test(key)
        ? [key, '[REDACTED]']
        : [key, value],
    ),
  );

export function createLogger(service: string): Logger {
  const write = (level: string, event: string, fields?: Record<string, unknown>) =>
    console.log(
      JSON.stringify({
        level,
        event,
        service,
        timestamp: new Date().toISOString(),
        ...redact(fields),
      }),
    );
  return {
    info: (event, fields) => write('info', event, fields),
    warn: (event, fields) => write('warn', event, fields),
    error: (event, fields) => write('error', event, fields),
  };
}
export { auditCoverage } from './audit-coverage';
export { auditPages, type AuditPageSummary } from './audit-pages';
export { analysisBusinessName, inferBusinessName, storedBusinessName } from './business-name';
