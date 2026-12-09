import { describe, expect, it } from 'vitest';
import {
  PUBLISHED_EXTENSION_IDS,
  allowedExtensionIds,
  assertAllowedExtensionRedirect,
} from './extension-redirect';

const store = PUBLISHED_EXTENSION_IDS[0];
const other = 'abcdefghijklmnopabcdefghijklmnop';
const production = { NODE_ENV: 'production' };

describe('extension redirect allowlist', () => {
  it('uses the verified store item ID', () => {
    expect(store).toBe('ocdpdgelbcofmnocndlnjmdakokpanpd');
  });

  it('accepts the published store extension in production with no configuration', () => {
    expect(() =>
      assertAllowedExtensionRedirect(`https://${store}.chromiumapp.org/`, production),
    ).not.toThrow();
  });

  it('rejects any other extension in production with no configuration (fails closed)', () => {
    expect(() =>
      assertAllowedExtensionRedirect(`https://${other}.chromiumapp.org/`, production),
    ).toThrow(/not authorized/);
  });

  it('EXTENSION_ALLOWED_IDS replaces the default list', () => {
    const environment = { ...production, EXTENSION_ALLOWED_IDS: ` ${other.toUpperCase()} ` };
    expect(allowedExtensionIds(environment)).toEqual([other]);
    expect(() =>
      assertAllowedExtensionRedirect(`https://${other}.chromiumapp.org/cb`, environment),
    ).not.toThrow();
    expect(() =>
      assertAllowedExtensionRedirect(`https://${store}.chromiumapp.org/`, environment),
    ).toThrow(/not authorized/);
  });

  it('rejects malformed, non-https and look-alike redirects everywhere', () => {
    for (const uri of [
      'not a url',
      `http://${store}.chromiumapp.org/`,
      `https://${store}.chromiumapp.org.evil.example/`,
      `https://evil.${store}.chromiumapp.org/`,
      'https://short.chromiumapp.org/',
      'https://chromiumapp.org/',
    ]) {
      expect(() => assertAllowedExtensionRedirect(uri, production)).toThrow(/not authorized/);
      expect(() => assertAllowedExtensionRedirect(uri, { NODE_ENV: 'development' })).toThrow(
        /not authorized/,
      );
    }
  });

  it('allows any well-formed extension ID only in local development', () => {
    expect(allowedExtensionIds({ NODE_ENV: 'development' })).toBe('any');
    expect(() =>
      assertAllowedExtensionRedirect(`https://${other}.chromiumapp.org/`, {
        NODE_ENV: 'development',
      }),
    ).not.toThrow();
  });
});
