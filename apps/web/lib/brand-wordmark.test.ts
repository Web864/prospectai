import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { wordmark } from './brand-wordmark.generated';

// Vitest runs from apps/web.
const source = JSON.parse(readFileSync(resolve('../../brand/source/wordmark-paths.json'), 'utf8'));

describe('generated wordmark outlines', () => {
  it('match the brand source (run `pnpm brand:assets` after changing brand/)', () => {
    expect(wordmark.prospect).toBe(source.prospect);
    expect(wordmark.ai).toBe(source.ai);
    expect(wordmark.capHeight).toBe(source.capHeight);
    expect([...wordmark.bounds]).toEqual(source.bounds);
  });
});
