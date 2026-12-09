// Usage: node scripts/store-assets.cjs <popup-screenshot-dir>
// Composes the Chrome Web Store screenshots (1280x800) and promo tile (440x280) in docs/chrome-web-store
// from popup screenshots made by e2e/result-visual.e2e.cjs and the brand lockups in brand/source.
// Regenerate after any logo or popup change:
//   pnpm build && node e2e/prepare.cjs /tmp/ext && node e2e/result-visual.e2e.cjs /tmp/ext /tmp/shots
//   node scripts/store-assets.cjs /tmp/shots
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const { join, resolve } = require('node:path');

const root = resolve(__dirname, '../../..');
const shots = resolve(process.argv[2] ?? '/tmp/shots');
const out = join(root, 'docs/chrome-web-store');
const fonts = join(root, 'apps/web/public/assets/prospectai/fonts');
const dataUrl = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`;
const lockup = (name) => readFileSync(join(root, 'brand/source', name), 'utf8');

const fontCss = `
@font-face{font-family:Manrope;src:url(${dataUrl(join(fonts, 'manrope-latin.woff2'), 'font/woff2')});font-weight:200 800}
@font-face{font-family:'DM Sans';src:url(${dataUrl(join(fonts, 'dm-sans-latin.woff2'), 'font/woff2')});font-weight:100 1000}
*{margin:0;box-sizing:border-box}body{font-family:'DM Sans',sans-serif;-webkit-font-smoothing:antialiased}`;

const screenshot = ({ popup, title, body }) => `<!doctype html><style>${fontCss}
body{width:1280px;height:800px;overflow:hidden;position:relative;
  background:radial-gradient(900px 600px at 0% 0%,#e3f4ef,transparent 70%),radial-gradient(800px 600px at 100% 100%,#e4ebf8,transparent 70%),#f5f8f9}
.copy{position:absolute;left:72px;top:50%;transform:translateY(-50%);width:520px;color:#0B1832}
.lockup svg{height:44px;width:auto;display:block}
h1{font-family:Manrope;font-weight:800;font-size:48px;line-height:1.08;letter-spacing:-0.02em;margin:36px 0 20px}
p{font-size:20px;line-height:1.6;color:#3d4b63}
.frame{position:absolute;right:72px;top:40px;width:560px;height:720px;border-radius:18px;overflow:hidden;
  box-shadow:0 30px 70px -20px rgba(11,24,50,.28),0 0 0 1px rgba(11,24,50,.08);background:#fff}
.frame img{width:560px;display:block}
</style><div class="copy"><div class="lockup">${lockup('prospectai-lockup.svg')}</div>
<h1>${title}</h1><p>${body}</p></div>
<div class="frame"><img src="${dataUrl(join(shots, popup), 'image/png')}"></div>`;

const promo = `<!doctype html><style>${fontCss}
body{width:440px;height:280px;overflow:hidden;color:#fff;padding:0 40px;display:flex;flex-direction:column;justify-content:center;
  background:radial-gradient(360px 260px at 100% 100%,rgba(39,197,170,.28),transparent 70%),linear-gradient(135deg,#0B1832 0%,#0d2a45 100%)}
.lockup svg{height:34px;width:auto;display:block}
h1{font-family:Manrope;font-weight:800;font-size:27px;line-height:1.18;letter-spacing:-0.015em;margin:26px 0 10px}
p{font-size:15px;line-height:1.5;color:rgba(255,255,255,.78)}
</style><div class="lockup">${lockup('prospectai-lockup-reverse.svg')}</div>
<h1>Website prospect analysis in one click</h1><p>Evidence-based scores and issues you can pitch</p>`;

const pages = [
  {
    file: 'screenshot-1-ready-1280x800.png',
    size: [1280, 800],
    html: screenshot({
      popup: '6-result-ready-light.png',
      title: 'Analyze a prospect’s website in one click',
      body: 'Open any business website, click the ProspectAI icon and get evidence-based scores in seconds. Only the page address is sent, and only when you click.',
    }),
  },
  {
    file: 'screenshot-2-result-1280x800.png',
    size: [1280, 800],
    html: screenshot({
      popup: '6-result-completed-light.png',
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
    await page.screenshot({ path: join(out, file) });
    await page.close();
    console.log('wrote', file);
  }
  await browser.close();
})();
