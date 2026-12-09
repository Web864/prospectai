// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BrandWordmark } from './brand-wordmark';
import { wordmark } from './brand-wordmark.generated';

// Vitest runs from apps/extension.
const source = JSON.parse(readFileSync(resolve('../../brand/source/wordmark-paths.json'), 'utf8'));

describe('BrandWordmark', () => {
  it('uses the outlines from the brand source, so the popup matches the logo files', () => {
    expect(wordmark.prospect).toBe(source.prospect);
    expect(wordmark.ai).toBe(source.ai);
    expect(wordmark.capHeight).toBe(source.capHeight);
    expect([...wordmark.bounds]).toEqual(source.bounds);
  });

  it('is one named image with the accent on "AI" only', () => {
    const { container } = render(<BrandWordmark />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toBe('ProspectAI');
    const paths = [...container.querySelectorAll('path')];
    expect(paths.map((path) => path.getAttribute('fill'))).toEqual([
      'currentColor',
      'var(--brand-signal, #079681)',
    ]);
  });
});
