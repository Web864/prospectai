import { describe, expect, it } from 'vitest';
import { normalizeWebsiteInput } from './workspace-views';

describe('normalizeWebsiteInput', () => {
  it('accepts bare domains and paths by assuming https', () => {
    expect(normalizeWebsiteInput('tartinebakery.com')).toBe('https://tartinebakery.com/');
    expect(normalizeWebsiteInput('  www.example.co.uk/menu ')).toBe(
      'https://www.example.co.uk/menu',
    );
  });

  it('keeps explicit http(s) URLs', () => {
    expect(normalizeWebsiteInput('https://tartinebakery.com/san-francisco/bakery')).toBe(
      'https://tartinebakery.com/san-francisco/bakery',
    );
    expect(normalizeWebsiteInput('http://example.com')).toBe('http://example.com/');
  });

  it('rejects values that cannot be a public website', () => {
    for (const value of ['', 'not a url', 'localhost', 'ftp://example.com', 'javascript:alert(1)'])
      expect(normalizeWebsiteInput(value)).toBeNull();
  });
});
