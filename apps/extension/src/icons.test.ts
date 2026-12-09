import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createManifest } from '../manifest.config';

const root = new URL('../', import.meta.url);

function pngInfo(path: string) {
  const bytes = readFileSync(new URL(path, root));
  expect(bytes.subarray(1, 4).toString('latin1')).toBe('PNG');
  // IHDR: width and height (big-endian) at bytes 16-23, colour type at byte 25.
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20), colorType: bytes[25] };
}

const manifest = createManifest({
  apiOrigin: 'https://example.test',
  appUrl: 'https://example.test',
  local: false,
}) as unknown as {
  icons: Record<string, string>;
  action: { default_icon: Record<string, string> };
};

describe('extension icons', () => {
  it.each(Object.entries(manifest.icons))('icons[%s] exists at its declared size', (size, path) => {
    const info = pngInfo(path);
    expect(info).toMatchObject({ width: Number(size), height: Number(size) });
    expect(info.colorType).toBe(6); // RGBA: transparent background, no baked-in frame
  });

  it.each(Object.entries(manifest.action.default_icon))(
    'action.default_icon[%s] exists at its declared size',
    (size, path) => {
      expect(pngInfo(path)).toMatchObject({ width: Number(size), height: Number(size) });
    },
  );

  it('ships the Chrome Web Store sizes', () => {
    expect(Object.keys(manifest.icons).sort()).toEqual(['128', '16', '32', '48']);
  });
});
