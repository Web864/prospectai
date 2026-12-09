/**
 * ProspectAI brand geometry and colors: the single source of truth for every logo file.
 *
 * The symbol ("Signal P") is three solid primitives on a 48-unit grid:
 *   stem   - the prospect: a solid, grounded business
 *   sweep  - the analysis: a quarter-turn scan that reads the website
 *   signal - the opportunity ProspectAI finds
 * Read together they form an abstract P without drawing a letter.
 *
 * Every coordinate is a multiple of 3, so the master lands on whole pixels at
 * 16, 24, 32 and 48 px. At 128 px the 36-unit artwork is exactly 96 px with 16 px
 * padding, which is the Chrome Web Store icon guideline.
 */

export const colors = {
  /** Existing --pa-color-ink. Stem and sweep on light backgrounds. */
  ink: '#0B1832',
  /** Existing --pa-color-primary. The signal on light backgrounds. */
  teal: '#079681',
  /** Existing dark-theme --pa-color-primary. The signal on dark backgrounds. */
  mint: '#27C5AA',
  /**
   * Theme-neutral teal for places that cannot know the background (Chrome toolbar,
   * extension menu, tab favicon fallback). At least 3:1 against white (3.36),
   * Chrome's light toolbar #F1F3F4 (3.01), dark toolbar #35363A (3.60) and #3C4043 (3.12).
   */
  signal: '#0A9E88',
  white: '#FFFFFF',
};

/** Master symbol on a 48 x 48 grid; artwork spans 6..42. */
export const symbol = {
  viewBox: '0 0 48 48',
  tightViewBox: '6 6 36 36',
  stem: { x: 6, y: 6, width: 12, height: 36, rx: 3 },
  sweep: 'M24 6a18 18 0 0 1 18 18H24z',
  signal: { cx: 36, cy: 36, r: 6 },
};

/**
 * Hand-hinted 16 x 16 version for the toolbar and tab favicon. It fills 14 of 16 px
 * (the master would use 12), keeps every straight edge on the pixel grid and keeps a
 * clear 2 px channel between the parts: 2 px between stem and sweep, and 2 px between
 * sweep and signal. The sweep is therefore 8 px wide and 7 px tall (a quarter ellipse,
 * one pixel shorter than the master's quarter circle). The first version of this icon
 * had only a 1 px channel above the signal against 2 px beside the stem, so the dot sat
 * closer to the sweep than the sweep to the stem.
 */
export const symbol16 = {
  viewBox: '0 0 16 16',
  stem: { x: 1, y: 1, width: 4, height: 14, rx: 0.75 },
  sweep: 'M7 1a8 7 0 0 1 8 7H7z',
  signal: { cx: 12.5, cy: 12.5, r: 2.5 },
};

function parts(geometry, body, signal) {
  const { stem, sweep, signal: dot } = geometry;
  return [
    `<rect x="${stem.x}" y="${stem.y}" width="${stem.width}" height="${stem.height}" rx="${stem.rx}" fill="${body}"/>`,
    `<path d="${sweep}" fill="${body}"/>`,
    `<circle cx="${dot.cx}" cy="${dot.cy}" r="${dot.r}" fill="${signal}"/>`,
  ].join('');
}

export function symbolSvg({ body, signal, geometry = symbol, viewBox, title = 'ProspectAI' }) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox ?? geometry.viewBox}" role="img" aria-label="${title}">` +
    `<title>${title}</title>${parts(geometry, body, signal)}</svg>\n`
  );
}

/** Rounded-square app tile (apple-touch-icon, PWA, social avatar): ink tile, white body, teal signal. */
export function appTileSvg({ size = 48, opaque = false } = {}) {
  const radius = opaque ? 0 : 11;
  // The glyph sits at 66% of the tile so it reads clearly inside iOS/Android masks.
  const scale = 0.66;
  const offset = (48 - 48 * scale) / 2;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${size}" height="${size}" role="img" aria-label="ProspectAI">` +
    `<title>ProspectAI</title><rect width="48" height="48" rx="${radius}" fill="${colors.ink}"/>` +
    `<g transform="translate(${offset} ${offset}) scale(${scale})">${parts(symbol, colors.white, colors.mint)}</g></svg>\n`
  );
}

/** Favicon that follows the browser's color scheme (SVG favicons support media queries). */
export function adaptiveFaviconSvg() {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${symbol16.viewBox}">` +
    `<style>.b{fill:${colors.ink}}.s{fill:${colors.teal}}` +
    `@media (prefers-color-scheme:dark){.b{fill:${colors.white}}.s{fill:${colors.mint}}}</style>` +
    parts(symbol16, 'currentColor', 'currentColor')
      .replace(/fill="currentColor"/, 'class="b"')
      .replace(/fill="currentColor"/, 'class="b"')
      .replace(/fill="currentColor"/, 'class="s"') +
    `</svg>\n`
  );
}

/**
 * Wordmark and lockup. The wordmark is Manrope ExtraBold (the product's display face,
 * SIL OFL 1.1), outlined by brand/scripts/outline-wordmark.py with real kerning and
 * -0.03em tracking. "AI" carries the signal color, as it already does in the product.
 */
export function wordmarkGroup(wordmark, { body, accent, x = 0, baseline = 0, scale = 1 }) {
  return (
    `<g transform="translate(${round(x)} ${round(baseline)}) scale(${round(scale, 5)})">` +
    `<path d="${wordmark.prospect}" fill="${body}"/><path d="${wordmark.ai}" fill="${accent}"/></g>`
  );
}

export function wordmarkSvg(wordmark, { body, accent }) {
  const [x0, y0, x1, y1] = wordmark.bounds;
  const pad = 4;
  const vb = [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2].map((v) => round(v));
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" role="img" aria-label="ProspectAI">` +
    `<title>ProspectAI</title>${wordmarkGroup(wordmark, { body, accent })}</svg>\n`
  );
}

/** Horizontal lockup: symbol height = 1.4 x cap height, cap height centered on the symbol. */
export function lockupGeometry(wordmark) {
  const symbolHeight = 36;
  const scale = symbolHeight / 1.4 / wordmark.capHeight;
  const capHeight = wordmark.capHeight * scale;
  const baseline = (symbolHeight - capHeight) / 2 + capHeight;
  const gap = 12; // one third of the symbol
  const textX = symbolHeight + gap - wordmark.bounds[0] * scale;
  const width = textX + wordmark.bounds[2] * scale;
  const bottom = Math.max(symbolHeight, baseline + wordmark.bounds[3] * scale);
  return { scale, baseline, textX, width, bottom };
}

export function lockupSvg(wordmark, { body, signal, accent = signal }) {
  const g = lockupGeometry(wordmark);
  const pad = 4;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${round(g.width + pad * 2)} ${round(g.bottom + pad * 2)}" role="img" aria-label="ProspectAI">` +
    `<title>ProspectAI</title><g transform="translate(-6 -6)">${parts(symbol, body, signal)}</g>` +
    wordmarkGroup(wordmark, { body, accent, x: g.textX, baseline: g.baseline, scale: g.scale }) +
    `</svg>\n`
  );
}

function round(value, digits = 2) {
  return Number(value.toFixed(digits));
}
