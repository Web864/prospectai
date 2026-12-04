/**
 * The crawler records one finding per page, so a site-wide template problem (for example a
 * missing meta description on every page) arrives as several identical findings. Reports show
 * each distinct issue once and list every page it was observed on.
 */
export interface GroupableFinding {
  category: string;
  title: string;
  evidence: string;
  sourceUrl: string | null;
  severity?: string | null | undefined;
  recommendation?: string | null | undefined;
}

export interface FindingGroup<T extends GroupableFinding> {
  key: string;
  finding: T;
  sourceUrls: string[];
}

export function groupFindings<T extends GroupableFinding>(
  findings: readonly T[],
): FindingGroup<T>[] {
  const groups = new Map<string, FindingGroup<T>>();
  for (const finding of findings) {
    const key = [finding.category, finding.title, finding.evidence, finding.recommendation ?? '']
      .join('\u0000')
      .toLowerCase();
    const group = groups.get(key);
    if (!group) {
      groups.set(key, {
        key,
        finding,
        sourceUrls: finding.sourceUrl ? [finding.sourceUrl] : [],
      });
    } else if (finding.sourceUrl && !group.sourceUrls.includes(finding.sourceUrl)) {
      group.sourceUrls.push(finding.sourceUrl);
    }
  }
  return [...groups.values()];
}

/** Short, readable label for a page URL on the analyzed site ("/about/our-story"). */
export function pageLabel(url: string) {
  try {
    const parsed = new URL(url);
    const path = `${parsed.pathname}${parsed.search}`;
    return path === '/' ? `${parsed.hostname} (home)` : path;
  } catch {
    return url;
  }
}
