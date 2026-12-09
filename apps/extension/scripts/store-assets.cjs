// Usage: node scripts/store-assets.cjs <popup-screenshot-dir>
// Composes the Chrome Web Store screenshots (1280x800) and promo tile (440x280) in docs/chrome-web-store
// from real popup captures in docs/chrome-web-store/source, popup screenshots made by
// e2e/result-visual.e2e.cjs, and the brand lockups in brand/source. Output is 24-bit PNG (no alpha).
// Regenerate after any logo or popup change:
//   pnpm build && node e2e/prepare.cjs /tmp/ext && node e2e/result-visual.e2e.cjs /tmp/ext /tmp/shots
//   node scripts/store-assets.cjs /tmp/shots
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const { createRequire } = require('node:module');
const { join, resolve } = require('node:path');

const root = resolve(__dirname, '../../..');
const shots = resolve(process.argv[2] ?? '/tmp/shots');
const out = join(root, 'docs/chrome-web-store');
// The store wants 24-bit PNG without alpha; Playwright writes RGBA, so flatten with Next's sharp.
const sharp = createRequire(
  createRequire(join(root, 'apps/web/package.json')).resolve('next/package.json'),
)('sharp');
const fonts = join(root, 'apps/web/public/assets/prospectai/fonts');
const dataUrl = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`;
const lockup = (name) => readFileSync(join(root, 'brand/source', name), 'utf8');

const fontCss = `
@font-face{font-family:Manrope;src:url(${dataUrl(join(fonts, 'manrope-latin.woff2'), 'font/woff2')});font-weight:200 800}
@font-face{font-family:'DM Sans';src:url(${dataUrl(join(fonts, 'dm-sans-latin.woff2'), 'font/woff2')});font-weight:100 1000}
*{margin:0;box-sizing:border-box}body{font-family:'DM Sans',sans-serif;-webkit-font-smoothing:antialiased}`;

// A user-supplied popup capture is shown whole (fit), an E2E full-page capture is cropped to the frame.
const screenshot = ({
  popup,
  title,
  body,
  dark = false,
  fit = false,
}) => `<!doctype html><style>${fontCss}
body{width:1280px;height:800px;overflow:hidden;position:relative;color:${dark ? '#fff' : '#0B1832'};
  background:${
    dark
      ? 'radial-gradient(900px 600px at 0% 0%,rgba(39,197,170,.16),transparent 70%),radial-gradient(800px 600px at 100% 100%,rgba(60,110,200,.16),transparent 70%),#0b1424'
      : 'radial-gradient(900px 600px at 0% 0%,#e3f4ef,transparent 70%),radial-gradient(800px 600px at 100% 100%,#e4ebf8,transparent 70%),#f5f8f9'
  }}
.copy{position:absolute;left:64px;top:50%;transform:translateY(-50%);width:${fit ? 390 : 520}px}
.lockup svg{height:${fit ? 38 : 44}px;width:auto;display:block}
h1{font-family:Manrope;font-weight:800;font-size:${fit ? 40 : 48}px;line-height:1.1;letter-spacing:-0.02em;margin:32px 0 18px}
p{font-size:${fit ? 18 : 20}px;line-height:1.6;color:${dark ? 'rgba(255,255,255,.74)' : '#3d4b63'}}
.frame{position:absolute;right:${fit ? 56 : 72}px;top:50%;transform:translateY(-50%);width:${fit ? 744 : 560}px;${fit ? '' : 'height:720px;'}
  border-radius:16px;overflow:hidden;background:${dark ? '#0e1a24' : '#fff'};
  box-shadow:0 30px 70px -20px rgba(0,0,0,${dark ? '.6' : '.28'}),0 0 0 1px ${dark ? 'rgba(255,255,255,.1)' : 'rgba(11,24,50,.08)'}}
.frame img{width:100%;display:block}
</style><div class="copy"><div class="lockup">${lockup(dark ? 'prospectai-lockup-reverse.svg' : 'prospectai-lockup.svg')}</div>
<h1>${title}</h1><p>${body}</p></div>
<div class="frame"><img src="${dataUrl(popup, 'image/png')}"></div>`;

const promo = `<!doctype html><style>${fontCss}
body{width:440px;height:280px;overflow:hidden;color:#fff;padding:0 40px;display:flex;flex-direction:column;justify-content:center;
  background:radial-gradient(360px 260px at 100% 100%,rgba(39,197,170,.28),transparent 70%),linear-gradient(135deg,#0B1832 0%,#0d2a45 100%)}
.lockup svg{height:34px;width:auto;display:block}
h1{font-family:Manrope;font-weight:800;font-size:27px;line-height:1.18;letter-spacing:-0.015em;margin:26px 0 10px}
p{font-size:15px;line-height:1.5;color:rgba(255,255,255,.78)}
</style><div class="lockup">${lockup('prospectai-lockup-reverse.svg')}</div>
<h1>Website prospect analysis in one click</h1><p>Evidence-based scores and issues you can pitch</p>`;

const userShots = join(out, 'source');
const pages = [
  {
    file: 'screenshot-1-ready-light-1280x800.png',
    size: [1280, 800],
    html: screenshot({
      popup: join(userShots, 'popup-ready-light.png'),
      fit: true,
      title: 'Analyze a prospect’s website in one click',
      body: 'Open any business website, click the ProspectAI icon and get evidence-based scores in seconds. Only the page address is sent, and only when you click.',
    }),
  },
  {
    file: 'screenshot-2-ready-dark-1280x800.png',
    size: [1280, 800],
    html: screenshot({
      popup: join(userShots, 'popup-ready-dark.png'),
      fit: true,
      dark: true,
      title: 'Scores, services to sell and a ready pitch',
      body: 'See what a prospect’s website is missing, which of your services fit and a tailored cold email, in light or dark mode.',
    }),
  },
  {
    file: 'screenshot-3-result-1280x800.png',
    size: [1280, 800],
    html: screenshot({
      popup: join(shots, '6-result-completed-light.png'),
      title: 'Real problems you can pitch',
      body: 'See website and opportunity scores, the issues found on the site and the services worth pitching. Save the prospect and draft a tailored pitch.',
    }),
  },
  { file: 'promo-tile-440x280.png', size: [440, 280], html: promo },
];

(async () => {
  const browser = await chromium.launch();
  for (const { file, size, html } of pages) {
    const page = await browser.newPage({
      viewport: { width: size[0], height: size[1] },
      deviceScaleFactor: 1,
    });
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot();
    await sharp(png).removeAlpha().png().toFile(join(out, file));
    await page.close();
    console.log('wrote', file);
  }
  await browser.close();
})();
