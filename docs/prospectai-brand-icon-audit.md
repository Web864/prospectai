# ProspectAI brand icon audit

Date: 2026-12-09. Scope: brand mark, wordmark, lockup, Chrome extension icon, favicon, web, PDF.
Not changed: analysis logic, crawler, worker, API, database, auth, billing, queue.

## Brand objective

Make the icon in a Chrome toolbar recognizable without the word "ProspectAI". The mark must be original, work at 16 px first, and look the same in the extension, the web app and the PDF report.

## Existing brand analysis

- Product: a website audit tool for client prospecting (agencies and freelancers). It crawls a prospect's public site, scores it from evidence, finds services to pitch and drafts outreach. Extension: popup + service worker, one click on the active tab.
- Design system: teal `#079681` (dark theme `#27C5AA`), ink navy `#0B1832`, Manrope for display, DM Sans for body (self-hosted, SIL OFL), one type scale in `apps/web/app/globals.css`. Dark sidebar and footer in both themes.
- Tone of the existing UI: precise, evidence-first, calm. Not playful, not "futuristic".

## Current icon problems

The old mark was a white Manrope "P" on a flat dark-teal square (`brand-mark.png`, 128 px, reused everywhere including the extension).

1. Generic: a letter on a colored tile is the most common extension icon pattern. Nothing identifies the product.
2. Wrong at 16 px: the old 16 px file was a hand-pixelled P with color fringing (cyan and sand pixels), visible in the toolbar.
3. Tile-dependent: without the teal square the P is just a letter, so it cannot sit on Chrome's own toolbar color.
4. One raster for everything: header, sidebar, footer, PDF and favicon all scaled the same 128 px PNG, with drop shadows and CSS filters added per page.
5. Contrast: `#06776E` on Chrome's dark toolbar is 2.2:1.

## Global research

Sources read for this decision:

- Chrome Web Store, "Supplying Images" (developer.chrome.com/docs/webstore/images): 128 px PNG, artwork 96 px with 16 px transparent padding for squarish icons, no baked-in edge, must work on light and dark, avoid large shadows, promo tile avoids text.
- Creative Bloq, "Why do all AI company logos look the same?": the category converged on spheres, spirals and soft organic blobs, which reads as interchangeable.
- DEV Community, "What makes a logo work at 16x16 pixels": one distinctive element, bold simple geometry, one or two colors, no gradients, glows or fine detail, start from an SVG master, apply a squint test.
- Fiverr and Webflow favicon guides (search results): favicons should use the symbol only, never a small wordmark; SVG favicons can follow `prefers-color-scheme`.

What I took from it:

- Avoid: sparkle, orb/blob, swirl, robot, brain, magnifier, bolt, purple-to-blue gradients, letter-in-circle.
- Keep: three solid primitives, one accent, flat color, the same shape at every size, a dedicated 16 px version.
- Competitor check (visual, from memory of public marks, not copied): ChatGPT/OpenAI (knot/blossom), Claude (radial burst), Perplexity (angular star/asterisk), Linear (rounded diagonal-stripe circle), Vercel (triangle), Notion (cube with N), Arc (rounded gradient square), sales-tool marks that are a letter on a tile. None combine a vertical bar, a quarter-disc and a dot.

## Concept directions considered

Each was rendered at 128/48/32/24/16 px on white, black and Chrome toolbar colors during design (throwaway sheets, not committed).

| Direction            | Idea                                                                                                           | Result                                                                                     |
| -------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| A. Signal P (chosen) | A bar (the prospect), a quarter-turn sweep (the analysis) and a dot (the opportunity). Together an abstract P. | Strong silhouette at 16 px, three parts survive, reads as a P without drawing one.         |
| B. Lifted block      | An L-shaped block with a square lifted off its corner (value being extracted).                                 | Clear shape but reads as a generic "layers" or "duplicate" icon.                           |
| C. Target brackets   | Four corner brackets around a dot (focus on a prospect).                                                       | Falls apart at 16 px (thin brackets), and is the "scan/target" cliché the brief ruled out. |
| D. Notched tile      | Rounded tile with a notch and a dot.                                                                           | Reads as a notification badge or a tile-with-cutout, no link to prospecting.               |

## Selected concept: "Signal P"

Three solid shapes on a 48-unit grid (artwork spans 6 to 42):

- Stem: 12 x 36 rounded bar. The prospect, a real business.
- Sweep: a quarter disc, radius 18. The analysis reading across the site.
- Signal: a circle, radius 6, in the accent color, set in the gap under the sweep. The opportunity that was found.

The stem and the sweep form the shoulder of a P; the dot sits where a P's bowl would close, so the letter is implied by negative space rather than drawn. The signal is the only accent color, which is also the product promise: one finding that matters.

## Why it was selected

Scored against the ten criteria in the brief (1 to 5; my own judgment, not user-tested):

| Criterion                 | A   | B   | C   | D   |
| ------------------------- | --- | --- | --- | --- |
| Recognition at tiny sizes | 5   | 4   | 2   | 4   |
| Distinctiveness           | 5   | 3   | 2   | 3   |
| Memorability              | 4   | 3   | 3   | 2   |
| Brand relevance           | 4   | 2   | 3   | 1   |
| Professionalism           | 4   | 4   | 3   | 4   |
| Toolbar visibility        | 5   | 4   | 2   | 4   |
| Dark/light                | 5   | 5   | 4   | 5   |
| Scalability               | 5   | 4   | 2   | 4   |
| Simplicity                | 5   | 5   | 3   | 5   |
| Long-term potential       | 4   | 3   | 2   | 2   |
| Total                     | 46  | 37  | 26  | 34  |

## Design principles

1. Three primitives only: rounded rectangle, quarter disc, circle.
2. Every master coordinate is a multiple of 3, so the mark lands on whole pixels at 48, 32, 24 and 16 px.
3. Gaps between parts are at least 6 units (1/8 of the grid) in the master, and 2 px in the hand-hinted 16 px version.
4. Flat color only. No gradient, glow, shadow or bevel in the mark itself.
5. The accent appears once.

## Color strategy

| Use                        | Body                  | Signal         | Notes                                              |
| -------------------------- | --------------------- | -------------- | -------------------------------------------------- |
| Primary, light backgrounds | ink `#0B1832`         | teal `#079681` | existing `--pa-color-ink` and `--pa-color-primary` |
| Reverse, dark backgrounds  | white `#FFFFFF`       | mint `#27C5AA` | existing dark-theme primary                        |
| Toolbar/extension icon     | `#0A9E88` (all parts) | same           | single theme-neutral color                         |
| Monochrome                 | black or white        | same           | all three shapes one color                         |

The toolbar color was chosen by contrast, not taste. `#0A9E88` measures 3.36:1 on white, 3.01:1 on Chrome's light toolbar `#F1F3F4`, 3.60:1 on the dark toolbar `#35363A` and 3.12:1 on `#3C4043` (WCAG 1.4.11 asks for 3:1 for graphics). The existing `#06776E` would be 2.2:1 on dark. In the toolbar the dot is not a second color, because at 16 px a teal dot beside ink or white bars drops contrast in one of the two themes; shape carries the "signal" instead. On web, the stem and sweep follow `currentColor` and the dot follows `--pa-brand-signal`, so the mark swaps with the theme without separate files.

## Typography / wordmark

Yes, a wordmark is worthwhile for the lockup, header and PDF; it is not used in the favicon or toolbar.

- Typeface: Manrope ExtraBold (800), the product's existing display face, SIL OFL 1.1, so there is no licensing issue and no font substitution.
- Outlined to paths by `brand/scripts/outline-wordmark.py` with HarfBuzz kerning, tracking -0.03em, no distortion. Outlining means the logo files do not depend on the font being installed.
- "AI" carries the signal color, as it already did in the product header.
- Lockup: symbol height is 1.4 x cap height, gap is one third of the symbol height, cap height centered on the symbol.
- The icon and wordmark each work alone.

## Chrome extension icon strategy

- `manifest.icons`: 16, 32, 48, 128. `action.default_icon`: 16, 24, 32 (added, so 1.5x displays get a native 24 px instead of a resampled 32).
- 16 px is a separate hand-hinted drawing (14 of 16 px used, edges on the pixel grid), not a downscale of the master.
- 24, 32, 48, 128 are rendered from the master SVG at their final size. 128 px has 96 px of artwork and 16 px of transparent padding, matching the store guideline. RGBA, no frame, no shadow.
- Popup: the header and the "Ready to analyze" hero now draw the same symbol inline (theme-aware) instead of loading a PNG, and the old gradient tile behind it was removed. The "AI" in the header wordmark uses the signal color instead of a teal-to-blue gradient.

## Small-size analysis

- Pixel-level view of the 16 px file: `docs/brand/previews/icon-16-pixels.png` (12x nearest-neighbour).
- Size ladder 128/64/48/32/24/16 on white, black, Chrome light, Chrome dark, mono: `size-ladder.png`. Grayscale: `size-ladder-grayscale.png`.
- Squint test: at 16 px the silhouette is a tall bar, a quarter disc and a dot. The bar plus the disc's flat top edge is a consistent outline, so it holds up when blurred. The dot is the first detail to soften; losing it still leaves a recognizable mark.
- Blind recognition: the silhouette (bar + quarter disc) is not shared by any of the competitor marks listed above. This is my judgment from a visual comparison, not a user test.
- Visual competition: `toolbar-context.png` places it among four neutral placeholder extension icons (generic shapes, not real products) in light and dark Chrome at 1x and 2x. It is the only one with an open, cut silhouette, and it is not louder than its neighbours.

## Light/dark versions

Delivered as separate artwork, not inversion: `prospectai-symbol.svg` (ink + teal), `-reverse.svg` (white + mint), `-solid.svg` (toolbar teal), `-mono-black.svg`, `-mono-white.svg`, and the app tile (ink tile, white body, mint signal) for apple-touch-icon and PWA sizes. The SVG favicon adapts via `prefers-color-scheme`.

## Files changed

Brand source: `brand/brand.mjs` (geometry and colors), `brand/scripts/build-brand-assets.mjs` (generator, `pnpm brand:assets`), `brand/scripts/outline-wordmark.py`, `brand/source/*.svg`, `brand/source/wordmark-paths.json`.

Extension: `manifest.config.ts` (toolbar icon sizes), `src/brand-mark.tsx`, `src/popup-app.tsx`, `src/popup.css`, `src/icons/*.png`, tests `src/brand-mark.test.tsx`, `src/icons.test.ts`.

Web: `components/brand-mark.tsx` (+ test), `site-shell`, `app-shell`, `admin-top`, `how-it-works-page`, `product-preview` (replace `<Image src="/brand-mark.png">`), CSS (`design-system`, `homepage`, `workspace`, `workspace-redesign`, `phase4`, `reference-marketing`, `theme`, `globals`: selectors moved from `img` to `.pa-brand-mark`, per-page drop shadows and filters removed), `app/layout.tsx` (icon metadata), `app/opengraph-image.tsx`, `components/structured-data.tsx`, `lib/analysis-pdf-render.ts`, `next.config.ts`, `lib/brand-assets.test.ts`.

## Assets generated

- `apps/web/public/favicon.ico` (16, 32, 48), `public/brand/favicon.svg` (adaptive), `icon-32/192/512.png`, `apple-touch-icon.png` (180, opaque), `prospectai-logo-512.png`, SVG symbol and lockup in both color modes. `public/brand-mark.png` is kept at the same path (now the new tile) so old links still work.
- `apps/extension/src/icons/icon-{16,24,32,48,128}.png`.
- Previews in `docs/brand/previews/`.
- PDF: the logo is drawn as vector paths with pdf-lib (no embedded bitmap; the PDF no longer needs `brand-mark.png`, so it was removed from `outputFileTracingIncludes`).

## Tests

Run on this branch:

- `pnpm format:check`: pass.
- `pnpm lint`: pass (all packages), plus `eslint brand`.
- `pnpm typecheck`: pass (after `pnpm prisma:generate`).
- `pnpm test`: all suites pass, including 10 new tests (BrandMark geometry equals the master SVG in web and extension, manifest icon files exist with declared dimensions and RGBA, favicon.ico sizes, SVG favicon has no external references, metadata icons resolve). Web 147 + new, extension 91 + new.
- `pnpm build:extension`: pass. `build:extension:production` with placeholder `VITE_APP_URL` and `VITE_API_BASE_URL`: pass, including `verify-release` (manifest icons and `default_icon` present in `dist`).
- `pnpm --filter @prospectai/web build`: pass.
- `git diff --check`: clean. No `localhost` strings added to shipped brand files.
- Served the production web build locally: `/favicon.ico`, `/brand/favicon.svg` and `/brand/apple-touch-icon.png` return 200 with correct content types and are linked from the page head.
- PDF generation: existing PDF tests pass; a real report was rendered with `pdftoppm` and the header checked.

## Visual verification

Render-based and browser-based, in headless Chromium (Playwright) at 2x, light and dark: marketing header, footer, login, signed-in workspace sidebar, extension popup header and hero (loaded as an unpacked extension), and the PDF header.

BROWSER VISUAL VERIFICATION OF THE REAL CHROME TOOLBAR: NOT AVAILABLE. The toolbar images are composites built from the actual 16 and 32 px files on Chrome's documented toolbar colors, not screenshots of Chrome's UI (headless Chromium has no toolbar). Please confirm in a real Chrome window after loading the rebuilt extension.

Dark-mode finding fixed during verification: the dark theme rule that recolors every link turned the whole lockup teal; `theme.css` now keeps "Prospect" in ink and sets the signal color on "AI" and the dot.

## Remaining recommendations

1. Rebuild the extension ZIP. The icons are inside the package, so the store ZIP on `claude/extension-store-release` must be rebuilt after this merges.
2. Refresh the store listing: its 128 px icon, the 440x280 promo tile and the two 1280x800 screenshots (`docs/chrome-web-store/`) show the old P and the old popup header. They were not changed here to avoid conflicts with that branch.
3. Trademark: Requires trademark search/legal review. This audit is a visual similarity check only, not legal clearance.
4. Real-device check of the 16 px icon in Chrome on 1x and 2x Windows/macOS displays, and in the extensions menu.
5. Social share card: the Open Graph image now carries the symbol; a dedicated 1200x630 brand card could be designed later.
6. If the accent ever changes, edit `brand/brand.mjs` and the two CSS custom properties (`--pa-brand-signal`, `--brand-signal`), then run `pnpm brand:assets`.

## Final brand decision

Adopt "Signal P": bar + quarter-turn sweep + signal dot, Manrope ExtraBold wordmark with "AI" in the signal color, ink and teal on light, white and mint on dark, one theme-neutral teal for the toolbar. It replaces the letter-on-tile P everywhere.
