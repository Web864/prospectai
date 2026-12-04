const labels: Record<string, string> = {
  cold_email: 'Cold email',
  dm: 'Direct message',
  linkedin: 'LinkedIn message',
  proposal: 'Proposal',
  follow_up: 'Follow-up',
};

export function pitchFormatLabel(format: string): string {
  return labels[format] ?? format.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
}
