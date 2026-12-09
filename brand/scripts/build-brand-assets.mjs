#!/usr/bin/env node
/**
 * Generates every ProspectAI logo file from brand/brand.mjs.
 *
 *   pnpm brand:assets
 *
 * Writes the editable SVG masters (brand/source), the web assets (apps/web/public),
 * the Chrome extension icons (apps/extension/src/icons) and the review previews
 * (docs/brand/previews). Rasters are rendered from vector at their final size, never
 * scaled up from a smaller bitmap. Uses the sharp build that Next.js already installs,
 * so the repo needs no extra dependency.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  adaptiveFaviconSvg,
  appTileSvg,
  colors,
  lockupSvg,
  symbol,
  symbol16,
  symbolSvg,
  wordmarkSvg,
} from '../brand.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const requireFromNext = createRequire(
  createRequire(join(root, 'apps/web/package.json')).resolve('next/package.json'),
);
const sharp = requireFromNext('sharp');
const wordmark = JSON.parse(await readFile(join(root, 'brand/source/wordmark-paths.json'), 'utf8'));

const written = [];
async function write(path, data) {
  const target = join(root, path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, data);
  written.push(relative(root, target));
}

/** Render an SVG string at an exact pixel size (no upscaling of a smaller bitmap). */
async function render(svg, size, { background } = {}) {
  const viewBox = /viewBox="([^"]+)"/.exec(svg)[1].split(/\s+/).map(Number);
  const density = (72 * size) / Math.max(viewBox[2], viewBox[3]);
  let image = sharp(Buffer.from(svg), { density }).resize(size, size, {
    fit: 'contain',
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  });
  if (background) image = image.flatten({ background });
  return image.png({ compressionLevel: 9, palette: false }).toBuffer();
}

/** Minimal ICO container holding PNG images (supported by every current browser). */
function ico(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, index) => {
    const entry = 6 + index * 16;
    header.writeUInt8(size >= 256 ? 0 : size, entry);
    header.writeUInt8(size >= 256 ? 0 : size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.png)]);
}

// ---------------------------------------------------------------- SVG masters
const svg = {
  primary: symbolSvg({ body: colors.ink, signal: colors.teal }),
  reverse: symbolSvg({ body: colors.white, signal: colors.mint }),
  solid: symbolSvg({ body: colors.signal, signal: colors.signal }),
  mono: symbolSvg({ body: '#000000', signal: '#000000' }),
  monoWhite: symbolSvg({ body: colors.white, signal: colors.white }),
  small: symbolSvg({ body: colors.signal, signal: colors.signal, geometry: symbol16 }),
  tile: appTileSvg(),
  tileOpaque: appTileSvg({ opaque: true }),
  wordmark: wordmarkSvg(wordmark, { body: colors.ink, accent: colors.teal }),
  wordmarkReverse: wordmarkSvg(wordmark, { body: colors.white, accent: colors.mint }),
  lockup: lockupSvg(wordmark, { body: colors.ink, signal: colors.teal }),
  lockupReverse: lockupSvg(wordmark, { body: colors.white, signal: colors.mint }),
  lockupMono: lockupSvg(wordmark, { body: '#000000', signal: '#000000' }),
  favicon: adaptiveFaviconSvg(),
};

const sources = {
  'prospectai-symbol.svg': svg.primary,
  'prospectai-symbol-reverse.svg': svg.reverse,
  'prospectai-symbol-solid.svg': svg.solid,
  'prospectai-symbol-mono-black.svg': svg.mono,
  'prospectai-symbol-mono-white.svg': svg.monoWhite,
  'prospectai-symbol-16.svg': svg.small,
  'prospectai-app-tile.svg': svg.tile,
  'prospectai-wordmark.svg': svg.wordmark,
  'prospectai-wordmark-reverse.svg': svg.wordmarkReverse,
  'prospectai-lockup.svg': svg.lockup,
  'prospectai-lockup-reverse.svg': svg.lockupReverse,
  'prospectai-lockup-mono-black.svg': svg.lockupMono,
};
for (const [name, content] of Object.entries(sources)) await write(`brand/source/${name}`, content);

// ---------------------------------------------------------------- Web
// Only files something references are generated (no spare sizes, no unused copies).
const web = 'apps/web/public';
await write(`${web}/brand/favicon.svg`, svg.favicon);
await write(
  `${web}/favicon.ico`,
  ico([
    { size: 16, png: await render(svg.small, 16) },
    { size: 32, png: await render(svg.solid, 32) },
    { size: 48, png: await render(svg.solid, 48) },
  ]),
);
await write(`${web}/brand/apple-touch-icon.png`, await render(svg.tileOpaque, 180));
// Organization logo in structured data (square, at least 112 px).
await write(`${web}/brand/prospectai-logo-512.png`, await render(svg.tile, 512));
// Legacy URL: search engines cached the old /brand-mark.png as the site logo, so it stays
// and now serves the current mark.
await write(`${web}/brand-mark.png`, await render(svg.tile, 128));

// Wordmark outlines for code that cannot use the Manrope font file: the extension popup,
// the PDF header and the social card. Generated so they can never drift from the masters.
const wordmarkModule = `// Generated by \`pnpm brand:assets\` from brand/source/wordmark-paths.json. Do not edit.
// Manrope ExtraBold (SIL OFL 1.1), outlined, 1 em = 100 units, baseline at y = 0.
export const wordmark = {
  advanceWidth: ${wordmark.advanceWidth},
  capHeight: ${wordmark.capHeight},
  bounds: ${JSON.stringify(wordmark.bounds)},
  prospect: '${wordmark.prospect}',
  ai: '${wordmark.ai}',
} as const;
`;
await write('apps/web/lib/brand-wordmark.generated.ts', wordmarkModule);
await write('apps/extension/src/brand-wordmark.generated.ts', wordmarkModule);

// ---------------------------------------------------------------- Chrome extension
const ext = 'apps/extension/src/icons';
await write(`${ext}/icon-16.png`, await render(svg.small, 16));
for (const size of [24, 32, 48, 128])
  await write(`${ext}/icon-${size}.png`, await render(svg.solid, size));

// ---------------------------------------------------------------- Previews
await buildPreviews();

console.log(written.map((path) => `  ${path}`).join('\n'));

async function buildPreviews() {
  const out = 'docs/brand/previews';
  const sizes = [128, 64, 48, 32, 24, 16];
  const label = (text, x, y, fill) =>
    `<text x="${x}" y="${y}" font-family="DejaVu Sans, Arial, sans-serif" font-size="13" fill="${fill}">${text}</text>`;

  // 1. Size ladder on white / black / Chrome light / Chrome dark / grayscale.
  const rows = [
    ['White, primary', '#FFFFFF', svg.primary, '#566885'],
    ['Black, reverse', '#000000', svg.reverse, '#A6BAC0'],
    ['Chrome light toolbar, extension icon', '#F1F3F4', null, '#566885'],
    ['Chrome dark toolbar, extension icon', '#35363A', null, '#A6BAC0'],
    ['Mono black on white', '#FFFFFF', svg.mono, '#566885'],
    ['Mono white on black', '#000000', svg.monoWhite, '#A6BAC0'],
  ];
  const cell = 150;
  const width = 40 + sizes.length * cell;
  const rowHeight = 190;
  const composites = [];
  let base = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${rows.length * rowHeight}">`;
  for (const [index, [name, bg, art, text]] of rows.entries()) {
    const y = index * rowHeight;
    base += `<rect y="${y}" width="${width}" height="${rowHeight}" fill="${bg}"/>${label(name, 20, y + 24, text)}`;
    for (const [column, size] of sizes.entries()) {
      const x = 20 + column * cell;
      base += label(`${size}px`, x + 60, y + rowHeight - 14, text);
      const png = art
        ? await render(art, size)
        : await readFile(
            join(root, ext, `icon-${[16, 24, 32, 48, 128].includes(size) ? size : 48}.png`),
          ).then((buffer) => (size === 64 ? render(svg.solid, 64) : buffer));
      composites.push({
        input: png,
        left: x + Math.round((cell - size) / 2) - 10,
        top: y + 40 + Math.round((128 - size) / 2),
      });
    }
  }
  base += '</svg>';
  const ladder = await sharp(Buffer.from(base)).composite(composites).png().toBuffer();
  await write(`${out}/size-ladder.png`, ladder);
  await write(`${out}/size-ladder-grayscale.png`, await sharp(ladder).grayscale().png().toBuffer());

  // 2. 16px pixel grid, enlarged 12x with nearest-neighbour so every pixel is visible.
  const zoom = [];
  for (const [bg, x] of [
    ['#FFFFFF', 0],
    ['#35363A', 220],
  ]) {
    zoom.push({
      input: { create: { width: 220, height: 220, channels: 4, background: bg } },
      left: x,
      top: 0,
    });
    const enlarged = await sharp(await readFile(join(root, ext, 'icon-16.png')))
      .resize(192, 192, { kernel: 'nearest' })
      .png()
      .toBuffer();
    zoom.push({ input: enlarged, left: x + 14, top: 14 });
  }
  await write(
    `${out}/icon-16-pixels.png`,
    await sharp({ create: { width: 440, height: 220, channels: 4, background: '#FFFFFF' } })
      .composite(zoom)
      .png()
      .toBuffer(),
  );

  // 3. Toolbar context: the icon beside neutral placeholder extension icons (generic shapes,
  //    not real products) in Chrome's light and dark toolbars, at 1x and 2x.
  const placeholders = [
    '<rect x="1" y="1" width="14" height="14" rx="3" fill="#4F7BE8"/>',
    '<circle cx="8" cy="8" r="7" fill="#E8833A"/>',
    '<rect x="1" y="1" width="14" height="14" rx="7" fill="#7A5AE0"/><rect x="5" y="5" width="6" height="6" rx="1" fill="#fff"/>',
    '<rect x="1" y="1" width="14" height="14" rx="2" fill="#2E2E2E"/><circle cx="8" cy="8" r="3.5" fill="#fff"/>',
  ];
  const toolbar = async (bg, field, fieldText, scale) => {
    const h = 34 * scale;
    const w = 560 * scale;
    let bar = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>`;
    bar += `<rect x="${10 * scale}" y="${5 * scale}" width="${330 * scale}" height="${24 * scale}" rx="${12 * scale}" fill="${field}"/>`;
    bar += `<text x="${26 * scale}" y="${21 * scale}" font-family="DejaVu Sans, Arial" font-size="${12 * scale}" fill="${fieldText}">tartinebakery.com</text>`;
    const icons = [placeholders[0], placeholders[1], null, placeholders[2], placeholders[3]];
    icons.forEach((icon, index) => {
      if (!icon) return;
      bar += `<svg x="${(360 + index * 34) * scale}" y="${9 * scale}" width="${16 * scale}" height="${16 * scale}" viewBox="0 0 16 16">${icon}</svg>`;
    });
    bar += '</svg>';
    const ours =
      scale === 1
        ? await readFile(join(root, ext, 'icon-16.png'))
        : await readFile(join(root, ext, 'icon-32.png'));
    return sharp(Buffer.from(bar))
      .composite([{ input: ours, left: (360 + 2 * 34) * scale, top: 9 * scale }])
      .png()
      .toBuffer();
  };
  const bars = [
    await toolbar('#FFFFFF', '#F1F3F4', '#3C4043', 1),
    await toolbar('#35363A', '#202124', '#E8EAED', 1),
    await toolbar('#FFFFFF', '#F1F3F4', '#3C4043', 2),
    await toolbar('#35363A', '#202124', '#E8EAED', 2),
  ];
  const tops = [0, 34, 68, 136];
  await write(
    `${out}/toolbar-context.png`,
    await sharp({ create: { width: 1120, height: 204, channels: 4, background: '#FFFFFF' } })
      .composite(bars.map((input, index) => ({ input, left: 0, top: tops[index] })))
      .png()
      .toBuffer(),
  );

  // 4. System sheet: symbol variants, app tile, wordmark and lockups.
  const sheet = async (items, bg, w, h) =>
    sharp({ create: { width: w, height: h, channels: 4, background: bg } })
      .composite(
        await Promise.all(
          items.map(async ([art, size, left, top, height]) => ({
            input: height
              ? await sharp(Buffer.from(art), { density: 600 }).resize({ height }).png().toBuffer()
              : await render(art, size),
            left,
            top,
          })),
        ),
      )
      .png()
      .toBuffer();
  const light = await sheet(
    [
      [svg.primary, 160, 30, 30],
      [svg.solid, 160, 210, 30],
      [svg.mono, 160, 390, 30],
      [svg.tile, 160, 570, 30],
      [svg.lockup, 0, 40, 230, 96],
      [svg.wordmark, 0, 40, 360, 56],
    ],
    '#FFFFFF',
    760,
    450,
  );
  const dark = await sheet(
    [
      [svg.reverse, 160, 30, 30],
      [svg.solid, 160, 210, 30],
      [svg.monoWhite, 160, 390, 30],
      [svg.tile, 160, 570, 30],
      [svg.lockupReverse, 0, 40, 230, 96],
      [svg.wordmarkReverse, 0, 40, 360, 56],
    ],
    '#0A1C31',
    760,
    450,
  );
  await write(`${out}/system-light.png`, light);
  await write(`${out}/system-dark.png`, dark);
  void symbol;
}
