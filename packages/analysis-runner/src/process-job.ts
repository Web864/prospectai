import { AI_SKIPPED_REGION_STATUS, OpenAiProvider, analyzeBusiness } from '@prospectai/ai';
import {
  PostgresAnalysisJobQueue,
  analyzeSiteEvidence,
  type ClaimedAnalysisJob,
  type DeterministicFinding,
} from '@prospectai/analysis';
import { loadAiEnvironment, loadGuestEnvironment } from '@prospectai/config';
import { crawlSite } from '@prospectai/crawler';
import { prisma } from '@prospectai/database';
import {
  aggregateOpportunityScore,
  calculateWebsiteComponents,
  calculateWebsiteScore,
  calculateAnalysisConfidence,
  opportunityScoringVersion,
  recommendServices,
  scoringVersion,
} from '@prospectai/scoring';
import { AppError, createLogger, inferBusinessName } from '@prospectai/shared';

const logger = createLogger('analysis-worker');

function leaseFor(job: ClaimedAnalysisJob) {
  return { id: job.id, lockedBy: job.lockedBy, attempt: job.attempt };
}

function databaseSeverity(severity: number) {
  if (severity >= 5) return 'CRITICAL' as const;
  if (severity >= 4) return 'HIGH' as const;
  if (severity >= 3) return 'MEDIUM' as const;
  if (severity >= 2) return 'LOW' as const;
  return 'INFO' as const;
}

function scoringInput(finding: DeterministicFinding) {
  return {
    code: finding.code,
    category: finding.category,
    severity: finding.severity,
    confidence: finding.confidence,
    commercialRelevance: finding.commercialRelevance,
    title: finding.title,
    evidence: finding.evidence.observation,
  };
}

export async function processJob(
  queue: PostgresAnalysisJobQueue,
  job: ClaimedAnalysisJob,
  heartbeatIntervalMs: number,
) {
  const lease = leaseFor(job);
  const reportProgress = async (
    status: Parameters<typeof queue.updateProgress>[1],
    progress: number,
  ) => {
    await queue.updateProgress(lease, status, progress);
    logger.info('analysis_job_stage', {
      jobId: job.id,
      stage: status,
      progress,
      attempt: job.attempt,
    });
  };
  const heartbeat = setInterval(() => {
    void queue.heartbeat(lease).catch((error: unknown) =>
      logger.error('job_heartbeat_failed', {
        jobId: job.id,
        error: error instanceof AppError ? error.code : 'BACKEND_UNAVAILABLE',
      }),
    );
  }, heartbeatIntervalMs);
  try {
    await reportProgress('validating', 5);
    const analysis = await prisma.websiteAnalysis.findFirst({
      where: { id: job.analysisId, organizationId: job.organizationId },
      include: {
        website: true,
        organization: {
          include: {
            memberships: {
              orderBy: { createdAt: 'asc' },
              take: 1,
              include: { user: { include: { profile: true } } },
            },
          },
        },
      },
    });
    if (!analysis)
      throw new AppError('NOT_FOUND', 'The analysis no longer exists in this organization.', 404);

    logger.info('analysis_job_claimed', {
      jobId: job.id,
      organizationId: job.organizationId,
      attempt: job.attempt,
      maxAttempts: job.maxAttempts,
    });

    await reportProgress('fetching', 15);
    const site = await crawlSite(new URL(analysis.website.canonicalUrl));
    const crawl = site.pages[0]!;

    await reportProgress('extracting', 40);
    const findings = analyzeSiteEvidence(site.pages.map((result) => result.page));
    const distinctFindings = [
      ...new Map(findings.map((finding) => [finding.code, finding])).values(),
    ];
    const findingInputs = distinctFindings.map(scoringInput);

    await reportProgress('rule_analysis', 60);
    const websiteScore = calculateWebsiteScore(findingInputs);
    const componentScores = calculateWebsiteComponents(findingInputs);
    const profile = analysis.organization.memberships[0]?.user.profile;
    const services = Array.isArray(profile?.services)
      ? profile.services.filter((value): value is string => typeof value === 'string')
      : [];
    const recommendations = recommendServices(findingInputs, services);
    const opportunityScore = aggregateOpportunityScore(recommendations);

    let businessSummary =
      crawl.page.description ??
      crawl.page.title ??
      `${analysis.website.domain} is a public business website analyzed from observable homepage evidence.`;
    let confidence =
      findings.length === 0
        ? 0.45
        : Number(
            (
              findings.reduce((total, finding) => total + finding.confidence, 0) / findings.length
            ).toFixed(2),
          );
    let businessName = inferBusinessName(
      site.pages.map((result) => result.page.title),
      analysis.website.domain,
    );
    // The API records 'skipped_region' at enqueue when the provider's terms do not allow AI for
    // the requester's region (see @prospectai/ai data-policy). Such runs never call the provider.
    const aiSkippedForRegion = analysis.aiStatus === AI_SKIPPED_REGION_STATUS;
    let aiStatus = aiSkippedForRegion ? AI_SKIPPED_REGION_STATUS : 'unavailable_not_configured';
    let partial = true;

    await reportProgress('ai_processing', 75);
    if (
      !aiSkippedForRegion &&
      (process.env.AI_PROVIDER === 'gemini'
        ? process.env.GEMINI_API_KEY
        : process.env.OPENAI_API_KEY)
    ) {
      try {
        const environment = loadAiEnvironment();
        const provider = new OpenAiProvider({
          apiKey: environment.OPENAI_API_KEY,
          model: environment.OPENAI_MODEL,
          baseUrl: environment.OPENAI_BASE_URL,
          fallbackModels: environment.AI_FALLBACK_MODELS,
        });
        const business = await analyzeBusiness(provider, {
          domain: analysis.website.domain,
          title: crawl.page.title,
          description: crawl.page.description,
          headings: crawl.page.headings,
          boundedText: site.pages
            .map((result) => `Source: ${result.finalUrl}\n${result.page.text}`)
            .join('\n')
            .slice(0, 120_000),
        });
        businessSummary = business.summary;
        businessName = business.companyName.trim() || businessName;
        confidence = business.confidence;
        aiStatus = 'completed';
        partial = false;
      } catch (error) {
        const reason =
          error instanceof AppError && typeof error.details.reason === 'string'
            ? error.details.reason
            : 'provider';
        aiStatus = `unavailable_${reason}`;
        logger.warn('analysis_ai_partial', {
          jobId: job.id,
          error: error instanceof AppError ? error.code : 'AI_UNAVAILABLE',
          reason,
          ...(error instanceof AppError && typeof error.details.providerStatus === 'number'
            ? { providerStatus: error.details.providerStatus }
            : {}),
          ...(error instanceof AppError && typeof error.details.model === 'string'
            ? { model: error.details.model }
            : {}),
        });
      }
    }

    await reportProgress('opportunity_scoring', 90);
    confidence = calculateAnalysisConfidence(
      confidence,
      site.pages.length,
      aiStatus === 'completed',
      site.skipped.length,
    );
    const guestEnvironment = loadGuestEnvironment();
    const rawContentExpiresAt = new Date(
      Date.now() + guestEnvironment.GUEST_RESULT_RETENTION_DAYS * 24 * 60 * 60_000,
    );
    await queue.withLease(lease, async (transaction) => {
      await transaction.opportunity.deleteMany({ where: { analysisId: analysis.id } });
      await transaction.finding.deleteMany({ where: { analysisId: analysis.id } });
      const persistedFindings: Array<{ id: string }> = [];
      for (const finding of findings) {
        persistedFindings.push(
          await transaction.finding.create({
            data: {
              analysisId: analysis.id,
              code: finding.code,
              category: finding.category,
              severity: databaseSeverity(finding.severity),
              confidence: finding.confidence,
              commercialRelevance: finding.commercialRelevance,
              title: finding.title,
              description: finding.description,
              evidence: finding.evidence,
              source: finding.source,
              sourceUrl: finding.sourceUrl,
              deterministicScore: finding.deterministicScore,
            },
          }),
        );
      }
      for (const recommendation of recommendations) {
        const findingIds = recommendation.findingIndexes
          .map((index) => {
            const matched = findings.indexOf(distinctFindings[index]!);
            return persistedFindings[matched]?.id;
          })
          .filter((value): value is string => Boolean(value));
        await transaction.opportunity.create({
          data: {
            analysisId: analysis.id,
            title: `${recommendation.service} opportunity`,
            summary: recommendation.commercialReason,
            serviceCategory: recommendation.service,
            strength: recommendation.strength,
            opportunityScore: recommendation.score,
            scoringVersion: opportunityScoringVersion,
            confidence: recommendation.confidence,
            evidence: recommendation.evidence,
            commercialReason: recommendation.commercialReason,
            pitchAngle: recommendation.pitchAngle,
            findings: {
              create: findingIds.map((findingId) => ({ findingId })),
            },
          },
        });
      }
      await transaction.websiteAnalysis.update({
        where: { id: analysis.id },
        data: {
          websiteScore,
          componentScores,
          auditSnapshot: {
            version: 'website-intelligence-v1',
            businessName,
            discovered: site.discovered,
            analyzed: site.pages.length,
            skipped: site.skipped,
            limitations: site.limitations,
            pages: site.pages.map((result) => ({
              url: result.finalUrl,
              title: result.page.title,
              status: result.page.status,
              responseTimeMs: result.page.responseTimeMs,
              audit: result.page.audit ?? {},
            })),
          },
          scoringVersion,
          opportunityScore,
          opportunityScoringVersion,
          confidence,
          businessSummary,
          aiStatus,
          extractedText: crawl.page.text,
          rawContentExpiresAt,
        },
      });
      await transaction.website.update({
        where: { id: analysis.websiteId },
        data: { canonicalUrl: crawl.finalUrl },
      });
      await queue.complete(lease, partial ? 'partial' : 'completed', transaction);
    });
    logger.info('analysis_job_completed', {
      jobId: job.id,
      outcome: partial ? 'partial' : 'completed',
      websiteScore,
      opportunityScore,
      findingCount: findings.length,
    });
  } catch (error) {
    if (error instanceof AppError && error.code === 'CONFLICT') {
      logger.warn('analysis_job_lease_lost', { jobId: job.id });
      return;
    }
    const result = await queue.fail(lease, {
      code: error instanceof AppError ? error.code : 'ANALYSIS_FAILED',
      message:
        error instanceof AppError
          ? error.message
          : 'The analysis worker could not finish this attempt.',
      ...(error instanceof AppError && typeof error.details.retryable === 'boolean'
        ? { retryable: error.details.retryable }
        : error instanceof Error &&
            'code' in error &&
            [
              'P1001',
              'P1002',
              'P1008',
              'P1017',
              'P2028',
              'P2034',
              'ECONNRESET',
              'ETIMEDOUT',
            ].includes(String(error.code))
          ? { retryable: true }
          : {}),
    });
    logger.error('analysis_job_failed', {
      jobId: job.id,
      attempt: job.attempt,
      retryScheduled: result.retry,
      errorCode: error instanceof AppError ? error.code : 'ANALYSIS_FAILED',
      reason:
        error instanceof AppError && typeof error.details.reason === 'string'
          ? error.details.reason
          : undefined,
    });
  } finally {
    clearInterval(heartbeat);
  }
}
