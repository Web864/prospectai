# Performance, security and compliance report

Date: 2026-12-10. All numbers below were measured in this session; nothing is projected.

## 1. Chrome extension

### Architecture facts (from `apps/extension/manifest.config.ts` and source)

| Check                      | Result                                                                                                                                          |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Manifest                   | V3, `minimum_chrome_version` 120, module service worker                                                                                         |
| Permissions                | `activeTab`, `storage`, `identity`, `alarms`. No `tabs`, no `<all_urls>`, no `scripting`, no `externally_connectable`                           |
| Host permissions           | Only the ProspectAI API origin                                                                                                                  |
| Content scripts            | **None.** The extension never runs code in visited pages, so it cannot slow them down                                                           |
| CSP                        | `script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'`                                                                 |
| Remote code                | None; `verify-release.mjs` checks the built package                                                                                             |
| Background work            | Only while a user-started analysis runs: one alarm every 30 s, cleared when the job ends                                                        |
| Message handling           | `onMessage` accepts only this extension's own pages (sender ID + URL check)                                                                     |
| Token refresh              | Serialized across popup and service worker with the Web Locks API (no double-spend of rotating refresh tokens)                                  |
| Storage                    | `chrome.storage.local` for tokens/job/theme; sign-in flow state in `storage.session` with access level `TRUSTED_CONTEXTS`                       |
| Popup timers and listeners | All cleaned up on unmount (reviewed `popup-app.tsx`, `motion.ts`); pointer effects batched per animation frame and skipped under reduced motion |

### Measurements

Production build (`build:production`), Chromium 1243 under xvfb, extension loaded unpacked, popup page
opened 7 times in fresh profiles, median reported. The API was unreachable from the sandbox, so the popup
measured its boot path (detect page → no API), which is the code that runs on every open.

| Metric                                                         | v0.1.1 (before)           | v0.1.2 (after)                             |
| -------------------------------------------------------------- | ------------------------- | ------------------------------------------ |
| Package size (excl. `.vite/`)                                  | 364,742 B, 12 files       | same code; manifest +27 B (longer summary) |
| Popup JS                                                       | 227.1 kB (72.0 kB gzip)   | unchanged                                  |
| Shared chunk (zod + schemas, used by popup and service worker) | 108.3 kB (31.4 kB gzip)   | unchanged                                  |
| Service worker entry                                           | 5.2 kB                    | unchanged                                  |
| Popup CSS                                                      | 19.6 kB (4.8 kB gzip)     | unchanged                                  |
| Popup DOMContentLoaded (median of 7)                           | 83 ms                     | unchanged code                             |
| Popup JS heap after boot                                       | 5.6 MB                    | unchanged code                             |
| DOM nodes at boot                                              | 37                        | unchanged code                             |
| Work on visited pages                                          | none (no content scripts) | none                                       |

**Optimizations tried and rejected (measured):**

- Marking `@prospectai/validation` as `sideEffects: false` to tree-shake unused schemas: the output was
  byte-identical (Rollup already dropped them; the 108 kB is mostly zod's runtime). Reverted.
- Lazy-loading zod in the service worker: not possible, MV3 service workers do not support dynamic
  `import()`.

**Conclusion:** the extension is already lean and least-privilege; no code change was justified. The only
extension change is the store summary in the manifest (v0.1.2). A future option is replacing the four
service-worker schemas with `zod/mini` to shrink the service-worker chunk, which needs changes to the shared
validation package; low value because the worker only wakes while an analysis runs.

## 2. Public website (Lighthouse)

Lighthouse 12.8.2, local production build (`next build && next start`, no database, so CMS lists are empty),
one run per page and form factor. Mobile preset = simulated slow 4G (150 ms RTT, 1.6 Mbps) + 4x CPU.
Single runs vary by a few points; differences of ±5 Performance points between before and after are noise,
because no change touched these pages' rendering beyond a small breadcrumb bar.

| Page             | Form    | Perf (before → after) | A11y      | Best pr.  | SEO       | LCP ms      | CLS           | TBT ms    |
| ---------------- | ------- | --------------------- | --------- | --------- | --------- | ----------- | ------------- | --------- |
| /                | mobile  | 91 → 88               | 100 → 100 | 100 → 100 | 100 → 100 | 2894 → 2957 | 0.001 → 0.001 | 195 → 253 |
| /                | desktop | 100 → 100             | 100 → 100 | 100 → 100 | 100 → 100 | 675 → 701   | 0.000 → 0.000 | 13 → 23   |
| features         | mobile  | 87 → 92               | 100 → 100 | 100 → 100 | 100 → 100 | 3025 → 2893 | 0.000 → 0.000 | 262 → 172 |
| features         | desktop | 100 → 100             | 100 → 100 | 100 → 100 | 100 → 100 | 652 → 656   | 0.000 → 0.000 | 24 → 2    |
| how-it-works     | mobile  | 92 → 90               | 100 → 100 | 100 → 100 | 100 → 100 | 2894 → 3073 | 0.000 → 0.000 | 133 → 169 |
| how-it-works     | desktop | 100 → 100             | 100 → 100 | 100 → 100 | 100 → 100 | 707 → 770   | 0.000 → 0.000 | 34 → 35   |
| faq              | mobile  | 94 → 94               | 100 → 100 | 100 → 100 | 100 → 100 | 2730 → 2870 | 0.000 → 0.000 | 117 → 107 |
| faq              | desktop | 100 → 100             | 100 → 100 | 100 → 100 | 100 → 100 | 637 → 680   | 0.000 → 0.000 | 11 → 7    |
| solutions        | mobile  | 94 → 95               | 100 → 100 | 100 → 100 | 100 → 100 | 2723 → 2731 | 0.001 → 0.001 | 112 → 91  |
| solutions        | desktop | 100 → 100             | 100 → 100 | 100 → 100 | 100 → 100 | 636 → 639   | 0.001 → 0.003 | 15 → 8    |
| pricing          | mobile  | 95 → 93               | 100 → 100 | 100 → 100 | 100 → 100 | 2772 → 2880 | 0.000 → 0.000 | 86 → 117  |
| pricing          | desktop | 100 → 100             | 100 → 100 | 100 → 100 | 100 → 100 | 625 → 640   | 0.000 → 0.000 | 5 → 0     |
| chrome-extension | mobile  | n/a → 94              | n/a → 100 | n/a → 100 | n/a → 100 | n/a → 2768  | n/a → 0.015   | n/a → 111 |
| chrome-extension | desktop | n/a → 100             | n/a → 100 | n/a → 100 | n/a → 100 | n/a → 647   | n/a → 0.003   | n/a → 8   |

Targets vs results (after):

| Target                | Result                                                                               |
| --------------------- | ------------------------------------------------------------------------------------ |
| SEO 100               | **100 on every page**                                                                |
| Accessibility 95–100  | **100 on every page** (the new page first scored 96 for 3.46:1 link contrast; fixed) |
| Best practices 95–100 | **100 on every page**                                                                |
| Performance 95–100    | Desktop **100** everywhere. Mobile **88–95**: below target                           |
| LCP ≤ 2.5 s           | Desktop 0.6–0.8 s. Mobile simulated 2.7–3.1 s: **above target in the lab**           |
| CLS ≤ 0.1             | 0.000–0.015 everywhere                                                               |
| INP ≤ 200 ms          | Field-only metric; needs CrUX/Search Console data from real users. Lab TBT 0–253 ms  |

### Why mobile LCP misses the target, and what was tried

The LCP element is the header wordmark text. LCP breakdown on mobile: TTFB ~0.45 s, **render delay ~2.5 s**.
The root layout imports 18 global stylesheets, built into ~14 CSS files totalling ~380 KB; every public page
downloads styles for the signed-in workspace too. Lighthouse estimates ~1 s of savings from render-blocking CSS
and ~40 KB of unused CSS on `/features`.

- **Tried:** Next.js `experimental.inlineCss`. HTML grew to 772 KB (138 KB gzip) and mobile scores got worse
  (home 91 → 88, features 87 → 84). **Reverted.**
- **Recommended next step (not done, larger refactor):** split CSS by route group: move workspace and admin
  stylesheets (`workspace*.css`, `dashboard.css`, `analysis-progress.css`, `auth.css`, `admin.css`) out of
  `app/layout.tsx` into `(app)` and `(auth)` route-group layouts, so public pages load only public CSS. Needs a
  visual regression pass on every screen in both themes.
- Lab mobile LCP is a pessimistic simulation; real-user LCP should be read from Search Console Core Web
  Vitals once the site has traffic.

## 3. Security, privacy and compliance

| Area                      | Finding                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chrome Web Store policies | Single purpose stated; permissions justified in LISTING.md; summary and description checked for keyword spam (no keyword > 5 occurrences); no testimonials; no competitor names                                                                                                                                                                                           |
| Privacy disclosures       | Listing, `/privacy` and the new `/chrome-extension` page say the same things (tab URL only on click, no browsing tracking, Gemini free-tier disclosure, EEA/CH/UK AI exclusion)                                                                                                                                                                                           |
| Website headers           | CSP without third-party script origins, HSTS (HTTPS builds), `nosniff`, `DENY` framing, strict referrer policy, Permissions-Policy (unchanged)                                                                                                                                                                                                                            |
| New outbound links        | Store links use `target="_blank" rel="noopener"`                                                                                                                                                                                                                                                                                                                          |
| JSON-LD                   | Serialised with `<` escaped (existing helper), no user input                                                                                                                                                                                                                                                                                                              |
| Analytics                 | **No analytics or tracking script was added.** GA4 would require a CSP change (`script-src`/`connect-src` for Google domains) and a consent decision (EEA/UK visitors); see SEO_MONITORING.md for a privacy-friendly option                                                                                                                                               |
| Secrets                   | Verification tokens are public by design (meta tags); read from env, not committed                                                                                                                                                                                                                                                                                        |
| Dependencies              | No new dependencies added. `pnpm audit --prod` (2026-12-10): 3 moderate advisories, all in `css-what` (<8.1.0) via `cheerio` in `packages/crawler` (server side, not the extension). They concern parsing untrusted CSS selectors; the crawler only uses fixed selectors from code, so exposure is low. Fix by upgrading `cheerio` when a release pulls `css-what` ≥8.1.0 |
