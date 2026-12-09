import { randomUUID } from 'node:crypto';
import { AppError, createLogger, errorEnvelope } from '@prospectai/shared';
import { flattenError, ZodError, type ZodType } from 'zod';

const logger = createLogger('api');

/**
 * Prisma codes for failures that are expected to clear on retry: transaction conflicts or
 * deadlocks (P2034), connection pool timeouts (P2024) and database connectivity (P1001,
 * P1002, P1008, P1017). Matched by code so this package stays independent of the ORM.
 */
const transientDatabaseCodes = new Set(['P2034', 'P2024', 'P1001', 'P1002', 'P1008', 'P1017']);

function transientDatabaseCode(error: unknown) {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === 'string' && transientDatabaseCodes.has(code) ? code : undefined;
}

/**
 * True when the database is not configured, unreachable at startup, or not migrated. These are
 * deployment problems, not bugs, so callers get a clear 503 instead of a generic 500. Detected by
 * name and code so this package does not depend on the Prisma client.
 */
function databaseUnavailable(error: unknown) {
  if (!error || typeof error !== 'object') return false;
  const { name, code } = error as { name?: unknown; code?: unknown };
  return name === 'PrismaClientInitializationError' || code === 'P2021' || code === 'P2022';
}

export function requestId(headers: Headers) {
  return headers.get('x-request-id') ?? randomUUID();
}
export function apiError(error: unknown, id: string): Response {
  if (error instanceof AppError)
    return Response.json(errorEnvelope(error, id), {
      status: error.status,
      headers: { 'X-Request-Id': id },
    });
  if (error instanceof ZodError)
    return Response.json(
      errorEnvelope(
        new AppError('VALIDATION_ERROR', 'The request is invalid.', 400, {
          issues: flattenError(error),
        }),
        id,
      ),
      { status: 400, headers: { 'X-Request-Id': id } },
    );
  const databaseCode = transientDatabaseCode(error);
  logger.error('api.unhandled_error', {
    requestId: id,
    errorName: error instanceof Error ? error.name : typeof error,
    errorMessage:
      error instanceof Error ? error.message.slice(0, 500) : String(error).slice(0, 500),
    databaseCode,
    stack: error instanceof Error ? error.stack?.split('\n').slice(0, 8).join('\n') : undefined,
  });
  if (databaseUnavailable(error))
    return Response.json(
      errorEnvelope(
        new AppError(
          'BACKEND_UNAVAILABLE',
          'This service is temporarily unavailable. Please try again later.',
          503,
          { retryable: false },
        ),
        id,
      ),
      { status: 503, headers: { 'X-Request-Id': id } },
    );
  if (databaseCode)
    return Response.json(
      errorEnvelope(
        new AppError('BACKEND_UNAVAILABLE', 'The service is busy. Please retry shortly.', 503, {
          retryable: true,
        }),
        id,
      ),
      { status: 503, headers: { 'X-Request-Id': id, 'Retry-After': '1' } },
    );
  return Response.json(
    errorEnvelope(new AppError('INTERNAL_ERROR', 'An unexpected error occurred.', 500), id),
    { status: 500, headers: { 'X-Request-Id': id } },
  );
}
/** Largest JSON body any API route accepts. Bounds parsing and validation cost per request. */
export const maxJsonBodyBytes = 256 * 1024;

/** Enforce the actual byte limit even when Content-Length is absent or understated. */
export async function readBoundedBody(request: Request, maxBytes: number): Promise<string> {
  const declared = Number(request.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > maxBytes)
    throw new AppError('VALIDATION_ERROR', 'The request body is too large.', 413);
  if (!request.body) return '';

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';
  try {
    for (let result = await reader.read(); !result.done; result = await reader.read()) {
      size += result.value.byteLength;
      if (size > maxBytes) {
        void reader.cancel().catch(() => undefined);
        throw new AppError('VALIDATION_ERROR', 'The request body is too large.', 413);
      }
      text += decoder.decode(result.value, { stream: true });
    }
    return text + decoder.decode();
  } finally {
    reader.releaseLock();
  }
}

/** Current API schemas use at most 30 entries in a collection and only shallow objects. */
function assertJsonShape(body: unknown) {
  const pending = [{ value: body, depth: 0 }];
  let values = 1;
  while (pending.length) {
    const { value, depth } = pending.pop()!;
    if (value === null || typeof value !== 'object') continue;
    const children = Object.values(value);
    values += children.length;
    if (depth >= 32 || children.length > 128 || values > 4_096)
      throw new AppError('VALIDATION_ERROR', 'The request JSON is too complex.', 413);
    for (const child of children) pending.push({ value: child, depth: depth + 1 });
  }
}

export async function parseJson<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = JSON.parse(await readBoundedBody(request, maxJsonBodyBytes));
  } catch (error) {
    if (error instanceof AppError) throw error;
    // Unreadable or non-JSON bodies are a client error, not a server fault.
    throw new AppError('VALIDATION_ERROR', 'The request body must be valid JSON.', 400);
  }
  assertJsonShape(body);
  return schema.parse(body);
}
