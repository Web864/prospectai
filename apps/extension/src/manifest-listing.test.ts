import { describe, expect, it } from 'vitest';
import { createManifest } from '../manifest.config';

const production = () =>
  createManifest({
    apiOrigin: 'https://prospectai.example',
    appUrl: 'https://prospectai.example',
    local: false,
  }) as { name: string; description: string; permissions: string[]; content_scripts?: unknown };

describe('store listing fields in the manifest', () => {
  it('keeps the published name and a summary within the Chrome Web Store limit', () => {
    const manifest = production();
    // Renaming the published item needs the owner's approval (docs/seo/CHROME_STORE_OPTIMIZATION.md).
    expect(manifest.name).toBe('ProspectAI – Website Prospect Analyzer');
    expect(manifest.name.length).toBeLessThanOrEqual(75);
    expect(manifest.description.length).toBeLessThanOrEqual(132);
  });

  it('does not repeat a keyword in the summary (store keyword-spam policy)', () => {
    const words = production()
      .description.toLowerCase()
      .match(/[a-z]{4,}/g)!;
    const counts = new Map<string, number>();
    for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
    expect(Math.max(...counts.values())).toBeLessThanOrEqual(2);
  });

  it('keeps least-privilege permissions and no content scripts', () => {
    const manifest = production();
    expect(manifest.permissions).toEqual(['activeTab', 'storage', 'identity', 'alarms']);
    expect(manifest.content_scripts).toBeUndefined();
  });
});
