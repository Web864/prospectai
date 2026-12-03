import { apiError, parseJson, requestId } from '@prospectai/api';
import { Prisma, prisma } from '@prospectai/database';
import { AppError } from '@prospectai/shared';
import { sendReportSchema } from '@prospectai/validation';
import { requireRequestActor } from '../../../../../../lib/request-actor';
import {
  generateAnalysisPdf,
  persistedPdfReport,
  reportFilename,
} from '../../../../../../lib/analysis-pdf';
import { buildClientReportDraft } from '../../../../../../lib/client-report-message';
import { clientEmailConfigured, sendClientEmail } from '../../../../../../lib/email';
import { enforceRateLimit } from '../../../../../../lib/rate-limit';

export const runtime = 'nodejs';

const SEND_LIMIT = 10;
const SEND_WINDOW_MS = 60 * 60 * 1000;

async function loadContext(organizationId: string, userId: string, analysisId: string) {
  const analysis = await prisma.websiteAnalysis.findFirst({
    // Guest analyses stay out: sending to a client is a registered-workspace action.
    where: { id: analysisId, organizationId, guestSessionId: null },
    include: {
      website: true,
      findings: { orderBy: [{ commercialRelevance: 'desc' }, { createdAt: 'asc' }] },
      opportunities: { orderBy: { opportunityScore: 'desc' } },
    },
  });
  if (!analysis) throw new AppError('NOT_FOUND', 'Analysis not found.', 404);
  if (analysis.status !== 'COMPLETED' && analysis.status !== 'PARTIAL')
    throw new AppError('CONFLICT', 'A completed or partial report is required to send.', 409);
  const [lead, user] = await Promise.all([
    prisma.lead.findFirst({
      where: { organizationId, websiteId: analysis.websiteId },
      include: { contacts: { orderBy: { createdAt: 'asc' } } },
    }),
    prisma.user.findUnique({ where: { id: userId }, include: { profile: true } }),
  ]);
  return { analysis, lead, user };
}

function evidenceRecommendation(evidence: Prisma.JsonValue) {
  return evidence &&
    typeof evidence === 'object' &&
    !Array.isArray(evidence) &&
    typeof evidence.recommendation === 'string'
    ? evidence.recommendation
    : undefined;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ analysisId: string }> },
) {
  const id = requestId(request.headers);
  try {
    const actor = await requireRequestActor(request);
    const { analysisId } = await params;
    const { analysis, lead, user } = await loadContext(
      actor.organizationId,
      actor.userId,
      analysisId,
    );
    const recipients = (lead?.contacts ?? []).flatMap((contact) =>
      contact.email ? [{ contactId: contact.id, name: contact.name, email: contact.email }] : [],
    );
    const draft = buildClientReportDraft({
      contactName: recipients[0]?.name ?? null,
      websiteUrl: analysis.website.canonicalUrl,
      domain: analysis.website.domain,
      senderName: user?.profile?.displayName ?? null,
      findings: analysis.findings.map((finding) => ({
        title: finding.title,
        category: finding.category,
        severity: finding.severity,
        description: finding.description,
        recommendation: evidenceRecommendation(finding.evidence),
        commercialRelevance: finding.commercialRelevance,
      })),
    });
    return Response.json(
      {
        data: {
          analysisId: analysis.id,
          leadId: lead?.id ?? null,
          domain: analysis.website.domain,
          websiteUrl: analysis.website.canonicalUrl,
          recipients,
          subject: draft.subject,
          message: draft.message,
          attachmentName: reportFilename(analysis.website.domain),
          emailConfigured: clientEmailConfigured(),
          replyTo: user?.email ?? null,
        },
      },
      { headers: { 'Cache-Control': 'private, no-store', 'X-Request-Id': id } },
    );
  } catch (error) {
    return apiError(error, id);
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ analysisId: string }> },
) {
  const id = requestId(request.headers);
  try {
    const actor = await requireRequestActor(request);
    const { analysisId } = await params;
    const input = await parseJson(request, sendReportSchema);
    const { analysis, lead, user } = await loadContext(
      actor.organizationId,
      actor.userId,
      analysisId,
    );
    if (!clientEmailConfigured())
      throw new AppError(
        'EMAIL_UNAVAILABLE',
        'Email sending is not set up yet. Add RESEND_API_KEY and EMAIL_FROM to the server environment, or download the PDF and send it yourself.',
        503,
      );
    await enforceRateLimit(
      request,
      'analysis.send-report',
      SEND_LIMIT,
      SEND_WINDOW_MS,
      actor.organizationId,
    );
    // Internal outreach drafts (pitches) are deliberately left out of the client's copy.
    const pdf = await generateAnalysisPdf(persistedPdfReport({ ...analysis, pitches: [] }));
    const result = await sendClientEmail({
      to: input.to,
      subject: input.subject,
      text: input.message,
      replyTo: user?.email,
      attachments: [{ filename: reportFilename(analysis.website.domain), content: pdf }],
    });

    if (result.delivered) {
      const activity = {
        organizationId: actor.organizationId,
        actorUserId: actor.userId,
        type: 'report.sent',
        metadata: { analysisId: analysis.id, recipient: input.to },
      };
      const knownContact = lead?.contacts.some(
        (contact) => contact.email?.toLowerCase() === input.to,
      );
      const newContact =
        input.saveContact && !knownContact
          ? [{ email: input.to, ...(input.recipientName ? { name: input.recipientName } : {}) }]
          : [];
      if (lead) {
        await prisma.lead.update({
          where: { id: lead.id },
          data: {
            ...(lead.status === 'NEW' ? { status: 'CONTACTED' as const } : {}),
            ...(newContact.length ? { contacts: { create: newContact } } : {}),
            activities: { create: activity },
          },
        });
      } else if (input.saveContact) {
        await prisma.$transaction(async (transaction) => {
          await transaction.$executeRaw(
            Prisma.sql`SELECT pg_advisory_xact_lock(hashtextextended(${`lead:${actor.organizationId}:${analysis.websiteId}`}, 0))`,
          );
          const existing = await transaction.lead.findFirst({
            where: { organizationId: actor.organizationId, websiteId: analysis.websiteId },
          });
          if (existing) {
            await transaction.lead.update({
              where: { id: existing.id },
              data: { contacts: { create: newContact }, activities: { create: activity } },
            });
            return;
          }
          await transaction.lead.create({
            data: {
              organizationId: actor.organizationId,
              websiteId: analysis.websiteId,
              status: 'CONTACTED',
              contacts: { create: newContact },
              activities: {
                create: [
                  { ...activity, type: 'lead.created', metadata: Prisma.JsonNull },
                  activity,
                ],
              },
            },
          });
        });
      }
    }

    return Response.json(
      {
        data: {
          delivered: result.delivered,
          recipient: input.to,
          message: result.delivered
            ? `Report sent to ${input.to}.`
            : 'Development mode: the email was captured in the server log and not delivered.',
        },
      },
      { headers: { 'Cache-Control': 'private, no-store', 'X-Request-Id': id } },
    );
  } catch (error) {
    return apiError(error, id);
  }
}
