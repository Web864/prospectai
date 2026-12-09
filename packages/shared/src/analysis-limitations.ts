export function analysisLimitations(status: string, aiStatus: string | null): string[] {
  if (status !== 'PARTIAL' && status !== 'partial') return [];
  const reasons: Record<string, string> = {
    unavailable_quota: 'AI analysis was unavailable because the provider allowance was exhausted.',
    unavailable_timeout: 'AI analysis did not return within its time limit.',
    unavailable_not_configured: 'AI analysis was not configured for this run.',
    unavailable_invalid_output: 'AI output did not pass validation and was not included.',
    unavailable_authorization: 'The AI provider could not authorize this analysis.',
    unavailable_overloaded:
      'AI analysis was unavailable because the AI provider was temporarily overloaded. Re-analyze to try again.',
    unavailable_network: 'AI analysis could not reach the AI provider.',
    unavailable_provider: 'The AI provider returned an error, so AI analysis was not included.',
    skipped_region:
      'AI summaries are not yet available in your region (EEA, Switzerland and the UK), so this report uses evidence and rule-based scoring only.',
  };
  return [
    reasons[aiStatus ?? ''] ?? 'AI analysis was unavailable for this run.',
    'This partial report contains the evidence and deterministic scoring that completed successfully. No unavailable AI output is included.',
  ];
}
