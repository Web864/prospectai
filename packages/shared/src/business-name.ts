/**
 * Derives a display name for the analyzed business from public evidence only.
 *
 * Order of trust: a name the AI step extracted and stored in the audit snapshot, then the brand
 * segment that repeats across the retrieved page titles ("The Bakery – Tartine Bakery",
 * "About Us – Tartine Bakery" → "Tartine Bakery"), then a single-title segment that matches the
 * domain. Returns null when nothing is supported, so callers fall back to the domain instead of
 * inventing a name.
 */
const separators = /\s+[|–—·•:]\s+|\s+-\s+/;
const maxLength = 80;

function domainLabel(domain: string) {
  const host = domain.toLowerCase().replace(/^www\./, '');
  return (host.split('.')[0] ?? host).replace(/[^a-z0-9]/g, '');
}

const compact = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

function matchesDomain(segment: string, label: string) {
  const value = compact(segment);
  if (value.length < 3 || label.length < 3) return false;
  return value === label || label.includes(value) || value.includes(label);
}

export function inferBusinessName(
  titles: ReadonlyArray<string | null | undefined>,
  domain: string,
): string | null {
  const label = domainLabel(domain);
  const candidates = new Map<string, { text: string; pages: number; domainMatch: boolean }>();
  for (const title of titles) {
    if (!title) continue;
    const segments = new Set(
      title
        .split(separators)
        .map((segment) => segment.replace(/\s+/g, ' ').trim())
        .filter((segment) => segment.length >= 2 && segment.length <= maxLength),
    );
    for (const segment of segments) {
      const key = segment.toLowerCase();
      const existing = candidates.get(key);
      if (existing) existing.pages += 1;
      else
        candidates.set(key, {
          text: segment,
          pages: 1,
          domainMatch: matchesDomain(segment, label),
        });
    }
  }
  const ranked = [...candidates.values()]
    .filter((candidate) => candidate.domainMatch || candidate.pages >= 2)
    .sort(
      (a, b) =>
        Number(b.domainMatch) - Number(a.domainMatch) ||
        b.pages - a.pages ||
        a.text.length - b.text.length,
    );
  return ranked[0]?.text ?? null;
}

export function storedBusinessName(snapshot: unknown): string | null {
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) return null;
  const value = (snapshot as Record<string, unknown>).businessName;
  return typeof value === 'string' && value.trim() ? value.trim().slice(0, 200) : null;
}

/** Name to show for an analysis: stored name, else title inference, else the domain itself. */
export function analysisBusinessName(snapshot: unknown, domain: string): string {
  const stored = storedBusinessName(snapshot);
  if (stored) return stored;
  const pages =
    snapshot && typeof snapshot === 'object' && !Array.isArray(snapshot)
      ? (snapshot as Record<string, unknown>).pages
      : null;
  const titles = Array.isArray(pages)
    ? pages.map((page) =>
        page && typeof page === 'object' && typeof (page as { title?: unknown }).title === 'string'
          ? (page as { title: string }).title
          : null,
      )
    : [];
  return inferBusinessName(titles, domain) ?? domain;
}
