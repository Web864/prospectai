// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BrandMark } from './brand-mark';

// Vitest runs from apps/extension.
const master = readFileSync(resolve('../../brand/source/prospectai-symbol.svg'), 'utf8');

describe('BrandMark', () => {
  it('draws the same geometry as the brand master SVG', () => {
    const { container } = render(<BrandMark />);
    const rect = container.querySelector('rect')!;
    const path = container.querySelector('path')!;
    const circle = container.querySelector('circle')!;
    expect(master).toContain(
      `<rect x="${rect.getAttribute('x')}" y="${rect.getAttribute('y')}" width="${rect.getAttribute('width')}" height="${rect.getAttribute('height')}" rx="${rect.getAttribute('rx')}"`,
    );
    expect(master).toContain(`<path d="${path.getAttribute('d')}"`);
    expect(master).toContain(
      `<circle cx="${circle.getAttribute('cx')}" cy="${circle.getAttribute('cy')}" r="${circle.getAttribute('r')}"`,
    );
  });

  it('is decorative, so the visible wordmark carries the name', () => {
    const { container } = render(<BrandMark />);
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });
});
