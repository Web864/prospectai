# SEO audit: ProspectAI website and Chrome extension (December 2026)

Audit date: 2026-12-10. Scope: the public website in `apps/web`, the Chrome extension in `apps/extension`
and the Chrome Web Store item `ocdpdgelbcofmnocndlnjmdakokpanpd`.

## How this audit was done, and its limits

- **Code inspection** of every public route, metadata helper, sitemap, robots, structured data and the
  extension manifest.
- **Lighthouse 12.8.2** against a local production build (`next build && next start`, no database), mobile
  (simulated slow 4G, 4x CPU) and desktop presets, one run per page. Results are in
  [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md).
- **Web search** (US results) for brand, category and competitor queries, plus the official Chrome Web Store
  and Google Search documentation.
- **Not possible from this environment:** the live site (`prospectai-ysyd.vercel.app`) and the live store page
  are blocked by the session's network policy and robots rules, so nothing here is measured on production.
  No Search Console, GA4, Bing or Chrome Web Store dashboard access, so **there is no verified ranking,
  impression, click or install data**. Every such number in these docs is marked as missing.

## Baseline: what was already good

| Area                    | State before this work                                                                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| Titles and descriptions | Unique per page from one list (`lib/site-metadata.ts`), title template `%s                                                                       | ProspectAI` |
| Canonicals              | Every public page sets `alternates.canonical`, resolved against `NEXT_PUBLIC_APP_URL`                                                            |
| Sitemap                 | `app/sitemap.ts` lists static pages plus published CMS blog posts and landing pages, revalidated every 60 s                                      |
| Robots                  | `/app`, `/admin`, `/api/`, `/onboarding`, `/extension/` disallowed, plus `X-Robots-Tag: noindex` headers and `noindex` metadata on private pages |
| Soft 404s               | Unknown paths return a real 404 (catch-all calls `notFound()` before streaming)                                                                  |
| Structured data         | Organization, WebSite, SoftwareApplication on `/`; BreadcrumbList on public pages; FAQPage on `/faq`; BlogPosting on posts                       |
| Social                  | Open Graph and Twitter cards with a generated 1200x630 image                                                                                     |
| Lighthouse              | SEO 100, Accessibility 100, Best practices 100 on all six audited pages (mobile and desktop)                                                     |
| Extension               | MV3, 4 permissions, one host permission, no content scripts, strict CSP (see [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md))                     |

## Findings (before), by priority

| #   | Priority | Finding                                                                                                                                                                                                                                                                                                   | Status                                                                                                                                                   |
| --- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Critical | **The website never linked to the Chrome Web Store.** No install path from search traffic, no "Install extension" page Google could show as a sitelink, and no link from the site to the store item (entity connection).                                                                                  | Fixed: `/chrome-extension` page, store links, footer and homepage links                                                                                  |
| 2   | Critical | **The site runs on a `vercel.app` subdomain**, and two Vercel projects (`prospectai`, `prospectai-ysyd`) can serve the same pages. A shared platform subdomain is weak for brand trust and makes Search Console domain properties impossible.                                                             | Needs owner: buy and connect a custom domain (costs money). Canonicals already point to `NEXT_PUBLIC_APP_URL`; set it to the same value on both projects |
| 3   | High     | **Brand name collision.** "Prospect AI" is also a contact-finder Chrome extension from prospectai.com (same sales-prospecting space), plus Dataro's ProspectAI and Reynolds' Prospect AI. Ranking #1 for the bare brand is unlikely while those exist; the descriptive suffix in the store title matters. | Documented in [COMPETITOR_ANALYSIS.md](COMPETITOR_ANALYSIS.md). Rename is the owner's call                                                               |
| 4   | High     | Breadcrumbs existed only as JSON-LD, used the long SEO title as the crumb name, and blog/solution articles had a 2-level trail that skipped the section.                                                                                                                                                  | Fixed: visible breadcrumb trail from the same data as the schema, 3-level trails for articles                                                            |
| 5   | High     | No crawler policy for AI search and training bots, and no `llms.txt`.                                                                                                                                                                                                                                     | Fixed: explicit groups in `robots.txt`, `ROBOTS_BLOCK_AI_TRAINING` switch, generated `/llms.txt`                                                         |
| 6   | Medium   | FAQ answers were vague ("combines observable website signals…"), so answer engines had little to quote.                                                                                                                                                                                                   | Fixed: direct first-sentence answers, three new factual questions                                                                                        |
| 7   | Medium   | No web app manifest; no Search Console / Bing verification hook.                                                                                                                                                                                                                                          | Fixed: `app/manifest.ts`; `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` env vars                                                               |
| 8   | Medium   | Store summary was 113 characters and did not name the checks people search for (SEO, mobile, accessibility).                                                                                                                                                                                              | Fixed in the manifest (v0.1.2); upload is an owner step                                                                                                  |
| 9   | Medium   | Prose links used `#079681` on the page background (3.46:1 contrast) and primary buttons inside articles had teal-on-teal text in the dark theme.                                                                                                                                                          | Fixed (`app/content.css`)                                                                                                                                |
| 10  | Low      | About 380 KB of CSS (14 files) is imported in the root layout, so every public page downloads workspace styles. Mobile LCP is 2.7 to 3.1 s in Lighthouse's slow-4G simulation, almost all "render delay".                                                                                                 | Measured; inlining CSS was tried and was slower, so reverted. Splitting public and workspace CSS is on the roadmap                                       |
| 11  | Low      | Blog has no posts in production (no database connected), so the blog index is thin.                                                                                                                                                                                                                       | Content plan in [CONTENT_STRATEGY.md](CONTENT_STRATEGY.md); needs DB + human-written posts                                                               |

## What changed (files)

Website (`apps/web`):

- `app/chrome-extension/page.tsx`, `components/chrome-extension-page.tsx` — new indexable extension page:
  what it does, 4-step how-to, check table, permissions table, 7-question FAQ, install CTAs. JSON-LD:
  SoftwareApplication (with `installUrl`) + FAQPage.
- `components/breadcrumbs.tsx`, `components/breadcrumbs.css` — visible breadcrumb trail + BreadcrumbList.
- `components/public-page.tsx`, `components/content-article.tsx`, `app/blog/[slug]/page.tsx` — use it.
- `components/structured-data.tsx` — Organization `sameAs` store URL and `alternateName`, WebSite
  `alternateName`/`description`/`inLanguage`, WebApplication with `featureList` and free `offers`, the
  extension as its own SoftwareApplication. No ratings are claimed.
- `lib/site-metadata.ts` — store URL/ID/name constants, short breadcrumb labels, `/chrome-extension` entry
  (sitemap, canonical, OG all derive from it).
- `app/robots.ts` — AI search and training crawler groups, preview deployments fully disallowed.
- `app/llms.txt/route.ts` — generated from the same facts the pages use.
- `app/manifest.ts` — web app manifest.
- `app/layout.tsx` — Search Console / Bing verification from env.
- `components/marketing-views.tsx` — FAQ rewritten for direct answers (+3 questions).
- `components/site-shell.tsx`, `components/homepage.tsx`, `components/feature-details.tsx` — internal links to `/chrome-extension`.
- `app/content.css` — prose tables, link contrast, dark-theme button text.
- `components/seo-discoverability.test.tsx` — 8 tests for the above.

Extension (`apps/extension`):

- `manifest.config.ts` — new store summary (130 characters); `package.json` version 0.1.2.
- `src/manifest-listing.test.ts` — name unchanged, summary ≤132, no repeated keyword, permissions unchanged.

Other: `.env.example` (3 new variables), these docs.

## Sitelinks

Google chooses sitelinks automatically; nothing can force them. The site now has what Google's documentation
says helps: a clear top-level structure with descriptive, unique titles, a visible navigation and footer
linking Features, How it works, Chrome extension, Solutions, Pricing, Blog, FAQ, Contact and Privacy,
breadcrumbs, and a `WebSite` entity with `name`/`alternateName` for the site-name system.
