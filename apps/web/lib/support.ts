import { randomBytes } from 'node:crypto';
import { prisma } from '@prospectai/database';
import { z } from 'zod';
import { supportTopics } from './support-topics';

/**
 * Optional public support address shown on /contact next to the form. The support form works
 * without it, so ProspectAI never needs an invented address to offer support.
 */
export function supportEmail(): string | null {
  const value = process.env.SUPPORT_EMAIL?.trim();
  return value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? value : null;
}

export const SUPPORT_REQUEST_ACTION = 'support.request';
export const SUPPORT_RESOURCE_TYPE = 'SupportRequest';
/** Support requests are deleted this long after they were sent (see runMaintenance). */
export const SUPPORT_RETENTION_DAYS = 365;

export { supportTopics };

export const supportRequestSchema = z.object({
  name: z.string().trim().max(120).optional(),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(254),
  topic: z.enum(Object.keys(supportTopics) as [keyof typeof supportTopics]),
  message: z
    .string()
    .trim()
    .min(10, 'Tell us a little more (at least 10 characters).')
    .max(5_000, 'Keep the message under 5,000 characters.'),
  /** Honeypot: hidden from people, so a value means an automated submission. */
  company: z.string().max(200).optional(),
});

export type SupportRequestInput = z.infer<typeof supportRequestSchema>;

export interface StoredSupportRequest {
  id: string;
  reference: string;
  createdAt: Date;
  name: string;
  email: string;
  topic: keyof typeof supportTopics;
  message: string;
  status: 'open' | 'resolved';
}

export function newSupportReference() {
  return `PA-${randomBytes(4).toString('hex').toUpperCase()}`;
}

/** Stored in the audit log table, which needs no extra service and no schema migration. */
export async function storeSupportRequest(
  input: SupportRequestInput,
  actor: { userId?: string; organizationId?: string } = {},
) {
  const reference = newSupportReference();
  await prisma.auditLog.create({
    data: {
      action: SUPPORT_REQUEST_ACTION,
      resourceType: SUPPORT_RESOURCE_TYPE,
      resourceId: reference,
      ...(actor.userId ? { actor: { connect: { id: actor.userId } } } : {}),
      ...(actor.organizationId ? { organization: { connect: { id: actor.organizationId } } } : {}),
      metadata: {
        name: input.name ?? '',
        email: input.email,
        topic: input.topic,
        message: input.message,
        status: 'open',
      },
    },
  });
  return reference;
}

function parseStored(row: {
  id: string;
  resourceId: string | null;
  createdAt: Date;
  metadata: unknown;
}): StoredSupportRequest | null {
  const parsed = z
    .object({
      name: z.string().default(''),
      email: z.string(),
      topic: z.enum(Object.keys(supportTopics) as [keyof typeof supportTopics]).catch('other'),
      message: z.string(),
      status: z.enum(['open', 'resolved']).catch('open'),
    })
    .safeParse(row.metadata);
  if (!parsed.success) return null;
  return {
    id: row.id,
    reference: row.resourceId ?? row.id,
    createdAt: row.createdAt,
    ...parsed.data,
  };
}

export async function listSupportRequests(limit = 200) {
  const rows = await prisma.auditLog.findMany({
    where: { action: SUPPORT_REQUEST_ACTION, resourceType: SUPPORT_RESOURCE_TYPE },
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: { id: true, resourceId: true, createdAt: true, metadata: true },
  });
  return rows.map(parseStored).filter((row): row is StoredSupportRequest => Boolean(row));
}

export async function setSupportRequestStatus(id: string, status: 'open' | 'resolved') {
  const row = await prisma.auditLog.findFirst({
    where: { id, action: SUPPORT_REQUEST_ACTION, resourceType: SUPPORT_RESOURCE_TYPE },
    select: { id: true, resourceId: true, createdAt: true, metadata: true },
  });
  const stored = row ? parseStored(row) : null;
  if (!stored) return false;
  await prisma.auditLog.update({
    where: { id },
    data: {
      metadata: {
        name: stored.name,
        email: stored.email,
        topic: stored.topic,
        message: stored.message,
        status,
      },
    },
  });
  return true;
}
