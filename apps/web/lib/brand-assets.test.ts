import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { metadata } from '../app/layout';

const publicFile = (path: string) => resolve('public', path.replace(/^\//, ''));

function pngSize(path: string) {
  const bytes = readFileSync(path);
  expect(bytes.subarray(1, 4).toString('latin1')).toBe('PNG');
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

describe('brand assets', () => {
  it('ships no unreferenced or competing logo files', () => {
    // Everything here is referenced by app/layout.tsx or components/structured-data.tsx.
    expect(readdirSync(publicFile('/brand')).sort()).toEqual([
      'apple-touch-icon.png',
      'favicon.svg',
      'prospectai-logo-512.png',
    ]);
  });

  it('every icon in the page metadata exists', () => {
    const icons = metadata.icons as {
      icon: { url: string }[];
      apple: { url: string; sizes: string };
    };
    for (const { url } of icons.icon) expect(existsSync(publicFile(url)), url).toBe(true);
    expect(pngSize(publicFile(icons.apple.url))).toEqual([180, 180]);
  });

  it('favicon.ico holds 16, 32 and 48 px images', () => {
    const ico = readFileSync(publicFile('/favicon.ico'));
    expect(ico.readUInt16LE(2)).toBe(1);
    const count = ico.readUInt16LE(4);
    const sizes = Array.from({ length: count }, (_, index) => ico[6 + index * 16]);
    expect(sizes).toEqual([16, 32, 48]);
  });

  it('the SVG favicon adapts to dark mode and has no external references', () => {
    const svg = readFileSync(publicFile('/brand/favicon.svg'), 'utf8');
    expect(svg).toContain('prefers-color-scheme:dark');
    // The xmlns URI is a namespace name, not a request; nothing else may point outside the file.
    expect(svg.replace(/xmlns="[^"]+"/g, '')).not.toMatch(/href=|url\(|https?:/);
  });

  it('the structured-data logo is a square raster of at least 112 px', () => {
    const [width, height] = pngSize(publicFile('/brand/prospectai-logo-512.png'));
    expect(width).toBe(height);
    expect(width).toBeGreaterThanOrEqual(112);
  });
});
