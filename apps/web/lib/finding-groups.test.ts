import { describe, expect, it } from 'vitest';
import { groupFindings, pageLabel } from './finding-groups';

const base = {
  category: 'SEO',
  title: 'Meta description is missing',
  evidence: 'No meta description was extracted.',
  severity: 'MEDIUM',
};

describe('groupFindings', () => {
  it('merges identical per-page findings and keeps every page', () => {
    const groups = groupFindings([
      { ...base, sourceUrl: 'https://a.example/' },
      { ...base, sourceUrl: 'https://a.example/about' },
      { ...base, sourceUrl: 'https://a.example/about' },
      { ...base, title: 'Other', sourceUrl: 'https://a.example/' },
    ]);
    expect(groups).toHaveLength(2);
    expect(groups[0]!.sourceUrls).toEqual(['https://a.example/', 'https://a.example/about']);
  });

  it('keeps findings with different evidence apart', () => {
    expect(
      groupFindings([
        { ...base, evidence: '2 buttons', sourceUrl: null },
        { ...base, evidence: '3 buttons', sourceUrl: null },
      ]),
    ).toHaveLength(2);
  });
});

describe('pageLabel', () => {
  it('shows the path, or marks the homepage', () => {
    expect(pageLabel('https://tartinebakery.com/san-francisco/bakery')).toBe(
      '/san-francisco/bakery',
    );
    expect(pageLabel('https://tartinebakery.com/')).toBe('tartinebakery.com (home)');
  });
});
