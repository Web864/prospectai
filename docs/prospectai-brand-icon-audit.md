# ProspectAI brand icon audit

Date: 2026-12-09. First pass: design and implement the mark (PR #17). Second pass (this revision): critically audit that implementation before it becomes the final brand.

Not changed in either pass: analysis logic, crawler, worker, API, database, auth, billing, queue.

**Decision: B, REFINE.** The concept stays. The audit found one real geometry flaw at 16 px and a wordmark that was rendered a different way on almost every surface. Both are fixed in this revision. Details below.

## Current design assessment

The mark ("Signal P") is three flat shapes on a 48-unit grid: a rounded bar, a quarter disc and a dot.

| Test            | Assessment                                                                                                                                                                                                                                                                                                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Distinctiveness | Strong. The silhouette (a tall bar next to a flat-topped quarter disc, with a dot under the disc) matches none of the marks in the competitive check below. It is not a circle, a letter on a tile, a sparkle or an organic blob.                                                                                                                                                     |
| Memorability    | Good, not exceptional. The shape is easy to describe ("a bar, a quarter circle and a dot"), which is what makes a mark recallable. It has no story a stranger would guess.                                                                                                                                                                                                            |
| Concept         | Moderate, and this audit does not oversell it. To a stranger it reads as an abstract P. The "prospect, analysis, opportunity" reading is something the brand explains; the shape does not say it by itself. That is acceptable for a mark meant to be learned, and it does carry one honest idea: a single accent dot among neutral shapes, which matches "one finding that matters". |
| Simplicity      | Strong. Three primitives, one accent, no gradients, no effects.                                                                                                                                                                                                                                                                                                                       |
| Geometry        | Intentional. Master edges sit on a 3-unit grid and the gaps are equal (6 units). Measured: the mass sits 6.3% left of the artwork's center and 2.1% above it (a heavy stem balanced by the dot). That is the natural weight of a P and reads as balanced, so it is unchanged.                                                                                                         |
| Brand maturity  | Looks like a serious B2B product. It is quiet, not loud.                                                                                                                                                                                                                                                                                                                              |

Weakness accepted rather than "fixed": ink coverage. At 16 px the mark fills 46% of the canvas, against 77% for a filled rounded-square neighbour and 60% for a filled circle. An open mark will always look lighter in a row of filled icons. "Toolbar analysis" shows why a container is the wrong fix.

## Evidence from provided references

The reference images attached to the request did not reach this session. The evidence below uses renders produced from the actual shipped files and committed in `docs/brand/previews/`: `size-ladder.png`, `size-ladder-grayscale.png`, `toolbar-context.png`, `icon-16-pixels.png`, `icon-16-candidates.png`, `system-light.png`, `system-dark.png`, `extension-popup-light-dark.png`, `pdf-header.png`, `web-header-light.png`, `web-header-dark.png`.

What was inspected, and what production actually uses:

| Asset                                                                                       | Used in production by                                                                                                                 |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/extension/src/icons/icon-{16,24,32,48,128}.png`                                       | `manifest.config.ts` (`icons` and `action.default_icon`); verified in the `dist` and `dist-production` manifests                      |
| `apps/web/public/favicon.ico` (16/32/48), `brand/favicon.svg`, `brand/apple-touch-icon.png` | `app/layout.tsx` icon metadata                                                                                                        |
| `apps/web/public/brand/prospectai-logo-512.png`                                             | Organization logo in `components/structured-data.tsx`                                                                                 |
| `apps/web/public/brand-mark.png`                                                            | Nothing in the code. Kept on purpose: search engines cached this URL as the site logo before this change. It now serves the new tile. |
| `BrandMark` components (web and extension), `brand-wordmark.generated.ts`                   | Header, sidebar, footer, auth pages, popup, social card, PDF                                                                          |
| `brand/source/*.svg`, `brand/brand.mjs`, `brand/scripts/*`                                  | Editable masters and the generator (`pnpm brand:assets`); not shipped                                                                 |

Removed in this revision because nothing referenced them: `public/brand/icon-32.png`, `icon-192.png`, `icon-512.png` (a byte-identical duplicate of `prospectai-logo-512.png`), and four SVG copies in `public/brand/`. A test now fails if an unreferenced file appears in `public/brand/`.

## 16px analysis

Method: the shipped `icon-16.png` was dumped as an alpha map and measured.

```
................
.:##:..#:::.....        . empty, : partial, # solid
.####..####::...
.####..#####::..
.####..######::.
.####..#######:.
.####..#######:.
.####..#######:.
.####...........
.####...........
.####.....::#::.
.####.....:###:.
.####.....#####.
.####.....:###:.
.:##:.....::#::.
................
```

Findings, answering the questions in the brief:

- **Silhouette recognizable?** Yes. A tall bar plus a flat-topped quarter disc is readable at 1x and 2x and after a blur (the squint test in `icon-16-candidates.png`).
- **Does the internal shape disappear?** No, with one defect (below).
- **Does the dot remain visible?** Yes. It is a 5 px disc. In the toolbar version it is the same color as the bars, so it is carried by shape, not color.
- **Visually noisy?** No. 129 pixels in total, 32 of them partial, all on curves.
- **Generic tiny symbol?** No. The open silhouette is the least generic thing in a toolbar of tiles and circles.

**Defect found and fixed.** The first version of this icon had a 1 px channel between the sweep and the dot but a 2 px channel between the stem and the sweep, so the dot sat visibly closer to the sweep than the sweep to the stem. The first revision of this document said the 16 px version kept 2 px gaps; that was wrong for the vertical channel. Fix: the 16 px sweep is now a quarter ellipse 8 px wide and 7 px tall (one pixel shorter than the master's quarter circle), so every channel is at least 2 px. Measured after the fix: stem to sweep 2 px, sweep to dot 2 px.

Is one master enough? One master plus one hand-hinted tiny version is sufficient. At 32 px one unit is 2/3 px, so every 3-unit edge is exactly 2 px; at 48 and 128 px edges also land on whole pixels, and the only soft pixels are on curves (16%, 9% and 4% of ink pixels at 32, 48 and 128). At 24 px the straight edges land on whole pixels; the dot becomes a 6 px squarish disc, which is how any circle of that size renders, and it still reads as a dot. A medium-size variant would not change recognition, so none was made. 16 px is the only size where the master would lose a channel (it would shrink the artwork to 12 px), which is why it is separate.

## Toolbar analysis

`toolbar-context.png` places the actual 16 px and 32 px files among four neutral placeholder icons (generic shapes, not real products) on light and dark toolbar colors at 1x and 2x.

- It reads as a distinct object. The neighbours are filled shapes; this is the only one with a cut silhouette.
- It is lighter than its neighbours (46% ink against 60 to 77%). That is a property of open marks, not a defect to hide.

**Does it need a container?** Tested, and no. `icon-16-candidates.png` renders the same mark inside a navy tile and inside a teal tile at 16 px. A tile forces the glyph down to about 10 px: the dot falls to about 3 px, the sweep turns into a gray smear and the channels close. On a dark toolbar the navy tile also almost disappears (1.46:1) and the white glyph floats in a dark blob. A tile would also bring back the "letter on a rounded square" look the first pass set out to avoid, and Chrome's guidance is not to add an edge. The open mark wins on legibility.

## Light/dark analysis

Contrast ratios computed from the hex values. Chrome toolbar colors are commonly seen defaults; Chrome themes change them, so treat them as representative, not guaranteed.

| Fill                   | White | #F1F3F4 | #E9EEF6  | #35363A | #3C4043 | #202124 |
| ---------------------- | ----- | ------- | -------- | ------- | ------- | ------- |
| Toolbar teal `#0A9E88` | 3.36  | 3.01    | **2.88** | 3.60    | 3.12    | 4.80    |
| Ink `#0B1832`          | 17.63 | 15.84   | 15.14    | 1.46    | 1.68    | 1.10    |
| White                  | 1.00  | 1.11    | 1.17     | 12.07   | 10.47   | 16.10   |

- A single toolbar color cannot clear 3:1 on both the lightest blue-tinted light toolbar and the lightest dark toolbar. The best compromise color lands near 2.95:1 on both extremes, so the current `#0A9E88` was kept rather than shifted. It is 3.0 to 4.8 on every toolbar in the table except the blue-tinted `#E9EEF6` (2.88). This is the one place the icon can fall just below the 3:1 guideline, and it is a remaining risk, not a pass.
- Ink and white are not used on the toolbar for exactly this reason: each disappears on the opposite theme.
- On the web, the stem and sweep follow `currentColor` and the dot follows `--pa-brand-signal`, so the symbol is ink and teal on light, light ink and mint on dark, and white and mint on the always-navy sidebar and footer.
- Grayscale (`size-ladder-grayscale.png`) and one-color black and white (`size-ladder.png`) both keep the silhouette, since nothing relies on hue.

## Wordmark analysis

The wordmark source is Manrope ExtraBold, outlined with real kerning at -0.03em tracking (`brand/scripts/outline-wordmark.py`). Typeface, weight, tracking and the "AI" accent are right for the brand: readable, geometric, matching the product's display face. "AI" is set apart by color only, with the same weight, size and spacing, so it reads as part of the name rather than a decorative suffix.

The audit's finding is that the wordmark was **not applied consistently**. Measured on the pages and in the code before this revision (symbol height divided by the typeface's cap height; the logo files use 1.4):

| Surface                             | Typeface and weight                          | Tracking | "AI" color    | Symbol / cap height |
| ----------------------------------- | -------------------------------------------- | -------- | ------------- | ------------------- |
| Marketing header (all public pages) | Manrope 800                                  | none     | `#098568`     | 1.39                |
| Login and signup                    | **DM Sans 800**                              | none     | **`#13A68D`** | 1.39                |
| Footer                              | **DM Sans bold, one color, no accent**       | none     | none          | **about 2.3**       |
| Workspace sidebar                   | Manrope 800                                  | none     | `#31C5A5`     | **1.6**             |
| Extension popup                     | **system Inter or Segoe 700, "AI" at 900**   | -0.01em  | `#079681`     | **about 2.2**       |
| PDF report                          | **Noto Sans Bold**                           | none     | `#007566`     | **about 2.2**       |
| Social card                         | **default sans-serif, text only, no symbol** | none     | `#2FD1AE`     | none                |
| Logo files                          | Manrope 800 outlined                         | -0.03em  | `#079681`     | 1.4                 |

Fix applied:

- `apps/web/app/brand.css` (loaded last) gives every web lockup the same treatment: Manrope, ExtraBold, display tracking token, one "AI" color shared with the dot (`--pa-brand-signal`), symbol exactly 1em (1.4 x cap height) and a gap of a third of the symbol. The auth pages, footer, sidebar and both product illustrations now use it. After the change, all 12 public and auth routes at 1440 px and 390 px measure Manrope 800, -0.03em, `#079681`, ratio 1.39. The old per-page rules that sized the symbol in px (19 rules) never took effect, because the component sets the size inline, so they were deleted rather than left misleading.
- The extension popup, PDF header and social card now draw the outlined wordmark paths, generated into `*.generated.ts` from the same source as the logo files, so they cannot drift. Tests compare the generated paths with `brand/source/wordmark-paths.json`.
- Logotypes are exempt from the WCAG contrast minimum anyway, and the live "AI" is 800 weight at 21 px or more on the web (WCAG "large text"), where `#079681` on white is 3.69:1, above the 3:1 large-text floor.

## Extension branding analysis

`extension-popup-light-dark.png` shows the popup header and hero in both themes.

- The symbol is 26 px beside a two-line text block (name over tagline), so it spans both lines. That is deliberately larger than the 1.4 x cap ratio of the horizontal lockup. It works as a stacked lockup with a descriptor and does not dominate the 640 px popup.
- The name is now the outlined brand wordmark (cap height 12 px), so the extension header matches the web header instead of using whatever system font is installed.
- The hero uses the same symbol at 34 px with no gradient tile behind it.
- Light and dark switch the stem color and the signal color together, from the same tokens the web uses.

## Competitive research

Sources: Creative Bloq and other design-press coverage of the AI-logo convergence on spheres, spirals and organic shapes; the Chrome Web Store image guidelines; Cognism's and Apollo.io's published rebrand notes. Those two pages discuss repositioning and a more cohesive identity but do not describe the marks, so no claim about those marks is made.

Visual comparison: monochrome marks from the open-source Simple Icons set (HubSpot, Semrush, Similarweb, Wappalyzer, Perplexity, Claude, Linear, Vercel, Notion, Product Hunt, Pinterest, PayPal, Intercom, Stripe) were rendered at 72 px and 16 px next to the mark. The comparison sheet is for internal review only and is deliberately **not** committed, because it reproduces third-party trademarks. Not rendered, because no clean source was available: Apollo.io, ZoomInfo, Lemlist, Clay, Hunter, Lusha, Seamless.AI and Cognism.

Findings:

- **Overused:** circle-and-letter (Product Hunt, Pinterest), organic bursts and swirls (the AI-lab pattern), a single bold glyph on a tile, and rounded-square app tiles in toolbars.
- **Weak at 16 px in the sample:** multi-part or thin-line marks (Perplexity, Notion's cube with an N, HubSpot's sprocket) lose their interior at 16 px.
- **What is distinctive here:** an open silhouette built from a bar and a quarter disc, with one detached dot. None of the 14 sampled marks share it. The nearest in spirit are the P marks (Product Hunt, Pinterest, PayPal), and they differ completely in silhouette.
- This is a visual check only. **Requires trademark search/legal review.**

## Decision

**B, REFINE.**

- Not A (keep as is): the 16 px channel was uneven and the wordmark was rendered inconsistently on most surfaces. Both are demonstrable defects.
- Not C (redesign): there is no fundamental branding problem. The silhouette is distinctive, survives 16 px, works in one color and in grayscale, and does not resemble any sampled mark. A redesign would be novelty for its own sake.

## Changes made

1. `brand/brand.mjs`: the 16 px sweep is an 8 x 7 quarter ellipse, giving 2 px channels everywhere. Regenerated `icon-16.png`, the 16 px slot in `favicon.ico`, `favicon.svg` and `brand/source/prospectai-symbol-16.svg`.
2. Wordmark unification (see table): new `apps/web/app/brand.css`; footer, auth pages, sidebar and product illustrations on one lockup; the extension popup, PDF header and social card use generated outlined paths.
3. PDF header: the wordmark is vector paths (adds about 3.6 KB to a report), and long business names are shortened with an ellipsis so they cannot run into the wider logo.
4. Removed 19 dead CSS rules and 5 competing `brand-accent` color rules.
5. Removed 7 unreferenced files from `apps/web/public/brand/` and added a test that keeps that folder to the three referenced files.
6. `.prettierignore` skips `*.generated.ts` (generator-owned format).
7. New tests: generated wordmark equals brand source (web and extension), `BrandWordmark` markup, `public/brand` contents.

Corrections to the first revision of this document: the 16 px version did not have 2 px channels in both directions (see 16px analysis), and the claim that the master "lands on whole pixels at 24 px" holds for straight edges only.

## Assets

Editable: `brand/source/` (symbol in ink/teal, reverse, solid toolbar teal, mono black, mono white, 16 px, app tile, wordmark and lockup in both color modes, outlined wordmark data). Generated: extension `icon-{16,24,32,48,128}.png`; web `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `prospectai-logo-512.png`, `brand-mark.png`; `*.generated.ts` wordmark modules. Regenerate everything with `pnpm brand:assets`.

## Tests

Run after the changes:

- `pnpm format:check`, `pnpm lint` (plus `eslint brand`), `pnpm typecheck`: pass.
- `pnpm test`: pass (extension 93, web 149, other packages unchanged).
- `pnpm build:extension` and `pnpm build:extension:production` (placeholder `VITE_APP_URL` and `VITE_API_BASE_URL`; `verify-release` passes): pass. Built manifests reference `icon-16/32/48/128` under `icons` and `icon-16/24/32` under `action.default_icon`; all files exist in `dist` at the declared sizes.
- `pnpm --filter @prospectai/web build`: pass. The served build returns 200 for `/favicon.ico`, `/brand/favicon.svg`, `/brand/apple-touch-icon.png` and `/opengraph-image` (PNG).
- Measurement of the shipped 16 px file after the fix: all internal channels at least 2 px.
- Computed styles on 12 public and auth routes at 1440 and 390 px: Manrope 800, -0.03em, one "AI" color, symbol 1.39 x cap height.
- `git diff --check`: clean. No new `localhost` strings in shipped brand files.

## Remaining verification

REAL CHROME VISUAL VERIFICATION: NOT AVAILABLE. Headless Chromium has no toolbar. Every toolbar image here is a composite of the shipped 16 and 32 px files on assumed toolbar colors, not a screenshot of Chrome's UI. The extension popup, web pages, PDF header and social card were rendered for real (headless Chromium and `pdftoppm`); the toolbar was not. Still needed:

1. Load the rebuilt extension in Chrome on a 1x and a 2x display, in light and dark Chrome (including a blue-tinted theme, where the toolbar teal measures 2.88:1), and check the pinned icon and the extensions menu.
2. Rebuild the store ZIP on `claude/extension-store-release` and refresh its 128 px icon, promo tile and screenshots; they still show the old P.
3. Trademark search or legal review before wide launch.

## Final recommendation

Adopt the refined Signal P as the final brand. Do not add a container, a gradient or any new symbol. Once the real-Chrome check passes, the mark is ready for the store. The icon, wordmark and lockup now come from one source on every surface; change `brand/brand.mjs` and run `pnpm brand:assets` instead of editing assets by hand.
