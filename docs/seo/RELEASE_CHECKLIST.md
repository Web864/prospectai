# Release checklist: SEO and store update (v0.1.2)

## Before merge (done in this PR)

- [x] `pnpm --filter @prospectai/web typecheck lint test` pass (41 files, 170 tests)
- [x] `pnpm --filter @prospectai/extension typecheck lint test` pass (12 files, 96 tests)
- [x] `build:production` for the extension passes `verify-standalone` and `verify-release`
- [x] Website production build succeeds; `/chrome-extension`, `/robots.txt`, `/llms.txt`, `/manifest.webmanifest` render
- [x] Lighthouse: SEO, Accessibility and Best practices 100 on 7 pages (mobile and desktop)
- [x] Visual check of `/chrome-extension` (desktop light, mobile dark), breadcrumbs on `/features` and `/faq`
- [x] No new dependencies; no analytics or tracking added

## Website deploy (owner)

- [ ] Merge the PR; production deploy succeeds
- [ ] `NEXT_PUBLIC_APP_URL` is the same canonical origin on every Vercel project serving the site
- [ ] Optional env: `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`, `ROBOTS_BLOCK_AI_TRAINING`
- [ ] Open `/robots.txt`: private paths disallowed in every group, sitemap URL uses the canonical origin
- [ ] Open `/sitemap.xml`: includes `/chrome-extension`
- [ ] Rich Results Test on `/chrome-extension` and `/faq`: BreadcrumbList, FAQPage, SoftwareApplication parse without errors
- [ ] "Add to Chrome" opens the live store item
- [ ] Search Console: submit sitemap, request indexing for `/` and `/chrome-extension`

## Chrome Web Store update (owner; Chrome blocks automation on the dashboard)

- [ ] Build: `VITE_APP_URL=<prod> VITE_API_BASE_URL=<prod>/api/v1 pnpm --filter @prospectai/extension build:production`
- [ ] Zip `apps/extension/dist-production` without `.vite/` (see docs/chrome-web-store/LISTING.md)
- [ ] Upload version 0.1.2 (permissions unchanged, so no new justifications)
- [ ] Store listing tab: paste the description from CHROME_STORE_OPTIMIZATION.md; website URL with UTM
- [ ] Keep the title unless the rename decision says otherwise
- [ ] (When ready) add real screenshots 3–5 and a video
- [ ] Submit for review; after approval, install from the store and run one analysis on a public site

## Rollback

Website: revert the merge commit (all changes are additive pages, metadata and CSS). Extension: the store
keeps 0.1.1 live until 0.1.2 is approved; a later upload can restore the old summary.
