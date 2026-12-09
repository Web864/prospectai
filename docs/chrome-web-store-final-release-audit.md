# ProspectAI — Chrome Web Store Final Release Audit

Date: 2026-12-09 · Branch: `claude/project-thread-lhk5o5` · Extension version: 0.1.1 · Store item:
`ocdpdgelbcofmnocndlnjmdakokpanpd`

## Executive Verdict

**SUPERSEDED BY ADMIN PRODUCTION VERIFICATION BELOW** (once this branch is merged and deployed to
`prospectai-ysyd.vercel.app`).

Every code, configuration and content blocker from earlier audits is fixed and tested. The release ZIP was built,
inspected and loaded from the ZIP itself in Chromium. The remaining steps are account actions that need the
owner's Google sign-in: merge/deploy, upload the ZIP, paste the prepared answers and press Submit. Nothing has
been uploaded or submitted from this session; the item is still **DRAFT**.

## Previous Audit Findings

`docs/chrome-web-store-final-release-audit.md` did not exist before this pass. The inputs were
`docs/chrome-web-store/LISTING.md` (PR #19/#20), `docs/extension-final-global-audit.md` (PR #4) and
`docs/final-global-production-commercial-audit.md` (PR #3). Open items they listed:

1. No support address (`SUPPORT_EMAIL` unset); `/contact` said no address is configured.
2. Gemini free tier vs EEA/UK/CH and "no personal information" terms.
3. `/privacy` and `/terms` marked "Draft pending legal review".
4. No Limited Use statement.
5. `EXTENSION_ALLOWED_IDS` unset, so any extension could request sign-in codes.
6. Listing said "a third-party AI service" instead of naming Google Gemini.

## Findings Re-verified

| #   | Finding                  | Re-verified result                                                                                                                                                                                                                                                 |
| --- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | No support channel       | True. No support address exists in the repo, `.env.example` or project notes. The only email seen is the owner's personal publisher Gmail, which was not used.                                                                                                     |
| 2   | Gemini terms             | True, and stricter than recorded: the terms (effective 23 March 2026) also require API users to be 18+. Code sent up to 40,000 characters of page text, including published emails and phone numbers, and the website assistant sent visitor questions unfiltered. |
| 3   | Draft notice             | True: `components/legal-pages.tsx` rendered it on both pages.                                                                                                                                                                                                      |
| 4   | Limited Use              | True: absent.                                                                                                                                                                                                                                                      |
| 5   | Allowlist                | Worse than described: an empty list **allowed every extension** in production (fail-open), and approval did not re-check it.                                                                                                                                       |
| 6   | Listing AI wording       | True.                                                                                                                                                                                                                                                              |
| —   | Extension "never tested" | Not a blocker: the owner installed and used it on a real site. The exact final ZIP was additionally loaded and rendered here (see Chrome Manual Verification).                                                                                                     |

## Fixes Implemented

- **Gemini data policy** (`packages/ai/src/data-policy.ts`): `GEMINI_API_TIER` (default `unpaid`). On the unpaid
  tier, analyses from EEA/CH/UK (from Vercel's `x-vercel-ip-country`; missing header on Vercel fails closed) are
  stored with `aiStatus = skipped_region` and never call Gemini; pitch drafts return a clear 503; the website
  assistant falls back to its extractive answer. On every tier, emails and phone numbers are removed from every
  provider request (`redactPersonalData`, applied centrally in `OpenAiProvider` and in the website assistant).
- **Extension ID lock** (`apps/web/lib/extension-redirect.ts`): production (`NODE_ENV=production`) with no
  `EXTENSION_ALLOWED_IDS` allows only `ocdpdgelbcofmnocndlnjmdakokpanpd`; only local development allows any ID.
  Redirects must be `https://<32 a–p chars>.chromiumapp.org`. Checked at request creation **and** at approval.
- **Support** (`/contact`, `POST /api/v1/support`, `/admin/support`): real support form stored in the existing
  audit-log table (no migration, no paid service), with honeypot, same-origin check, 5/hour per client and
  300/day global limits; site admins (`SITE_ADMIN_EMAILS`) see, reply to and resolve requests; messages are
  purged after 365 days by the existing maintenance run. `SUPPORT_EMAIL` stays optional.
- **Privacy policy and terms** rewritten (below); draft notice removed; "Last updated" date added; terms add the
  18+ requirement and an AI section.
- **Popup disclosure:** the fine print under Analyze now names Google Gemini and links the privacy policy.
- **Partial-result reason** for `skipped_region` added to the API, PDF and extension limitation text.
- **Version** bumped to 0.1.1 so the upload is never refused for a reused version number.
- **Listing and dashboard answers** rewritten in `docs/chrome-web-store/LISTING.md`.
- PR #20 (real store screenshots, no alpha) is merged into this branch.

## Privacy Policy Changes

Rebuilt from the actual code paths: account data (scrypt hash, Google sign-in), onboarding answers, analyses
(URL, retrieved text, findings, pitches), workspace content, guest token, hashed tokens, support messages, Stripe
billing (web only), hashed IP for rate limiting, non-stored country for AI gating, host request logs. Extension
behaviour (activeTab only on click, sent only on Analyze, no content scripts/history/page reading, local storage
contents, removal on sign-out/uninstall). Use purposes; no sale/ads/credit. AI section naming Google Gemini,
exactly what is sent, redaction, and the tier-specific Google terms (the paragraph switches automatically with
`GEMINI_API_TIER`). Named processors: Vercel, Supabase (US), Google, Stripe, Resend. Limited Use statement.
Retention taken from code: account data until deletion; guest sessions 30 days then raw text purged; sign-in
requests 10 min; access tokens 1 h; extension sessions 30 days; web sessions 7 days; rate-limit buckets and spent
tokens auto-deleted; support messages 365 days; deletion/export on request via the form. Security, rights, 18+,
US processing, change notice, contact form.

## AI Provider / Gemini Decision

- Actually used: Gemini API through its OpenAI-compatible endpoint (`AI_PROVIDER=gemini`, `GEMINI_API_KEY` set in
  Vercel), models `gemini-3.5-flash-lite` with Flash-Lite fallbacks.
- Tier: unpaid. The owner first chose to enable billing, then decided on 2026-12-09 to stay on the free tier.
- Unpaid terms (verified at https://ai.google.dev/gemini-api/terms): Google may use prompts/responses to improve
  products; human reviewers may read them (disconnected from the account first); "Do not submit sensitive,
  confidential, or personal information to the Unpaid Services"; only Paid Services may serve EEA/CH/UK users.
- Strategy implemented: free tier with safeguards (region gate + contact-detail redaction + no identity sent +
  explicit disclosure in policy, listing and popup). Switching later needs only Cloud Billing on the key's
  project and `GEMINI_API_TIER=paid`: the region gate lifts and the policy text changes by itself.
- Residual risk, stated plainly: on the free tier Google's reviewers may read the public page text and domain
  that ProspectAI sends (without any user identity). That is disclosed, but a reviewer could still question it
  against Limited Use. The paid tier removes that risk at roughly $0.30/$2.50 per million input/output tokens for
  `gemini-3.5-flash-lite` (https://aistudio.google.com/docs/pricing).

## Data Disclosure Decision

Ticked: Personally identifiable information (account email/name, support email), Authentication information
(tokens), Location (hashed IP, derived country), Web history (analyzed URLs and history), Website content (text
of the analyzed site, retrieved server-side and sent to Gemini). Not ticked: Health, Financial/payment (Stripe on
the website only), Personal communications, User activity. Each item maps to a sentence in the privacy policy.

## Support Configuration

Support URL `https://prospectai-ysyd.vercel.app/contact`. Messages are readable at `/admin/support` by verified
accounts listed in `SITE_ADMIN_EMAILS`. If that variable is empty in Vercel, messages are still stored but nobody
can open the inbox, so the owner must make sure their own address is listed (one env var, not an invented value).

## Extension ID Authorization

Source of truth: the owner's Developer Dashboard screenshot (2026-12-09, item "ProspectAI – Website Prospect
Analyzer", Status Draft, ID `ocdpdgelbcofmnocndlnjmdakokpanpd`). Production defaults to that ID with no env var
needed; `EXTENSION_ALLOWED_IDS` overrides it. Consequence: after deployment an **unpacked** build (different ID)
can still analyze as a guest but cannot sign in against production; the store-installed copy can.

## Manifest Audit

MV3; module service worker; `action` popup with 16/24/32 toolbar icons; icons 16/32/48/128; `minimum_chrome_version`
120; CSP `script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'`; no
`web_accessible_resources`, no `externally_connectable`, no content scripts, no side panel (rejected in PR #4
because side panels do not receive activeTab). Nothing obsolete.

## Permissions

| Permission  | Used in                             | Needed                                       | Narrower option                           |
| ----------- | ----------------------------------- | -------------------------------------------- | ----------------------------------------- |
| `activeTab` | `popup-app.tsx` `chrome.tabs.query` | Yes, to know the site                        | None narrower; `tabs` would be broader    |
| `storage`   | `job-store.ts`, `service-worker.ts` | Yes, recovery + tokens                       | `storage` is already minimal              |
| `identity`  | `launchWebAuthFlow`                 | Yes, sign-in                                 | None                                      |
| `alarms`    | background badge check              | Yes, completion badge after the popup closes | Could be dropped only by losing the badge |

None can be optional: each is used in the core flow the first time.

## Host Permissions

Only `https://prospectai-ysyd.vercel.app/*`. No `<all_urls>`, no localhost, no staging. Arbitrary sites still work
because the server, not the extension, fetches them. `verify-release.mjs` rejects any extra host.

## Security

Secret sweep of source and `dist-production`: no Stripe, Gemini/Google (`AIza…`), OpenAI (`sk-…`), Resend,
Postgres URLs or private keys. `localhost`/`127.` strings in the bundle are only the URL guards that reject local
addresses. `.env` is git-ignored. PKCE + hashed codes and tokens unchanged.

## Authentication

Unit tests cover: store ID accepted with no config; any other ID rejected in production; malformed, `http:`,
look-alike (`…chromiumapp.org.evil.example`, subdomain) and short IDs rejected everywhere; env override replaces
the default; local development accepts any well-formed ID. Approval re-checks the allowlist. Existing tests cover
expired handoffs, code reuse, refresh rotation and 30-day session expiry, sign-out removal of all local tokens.

## Analysis Flow

Unchanged pipeline (PR #14 inline runner): enqueue with idempotency key → one job → claim with lease →
crawl → evidence → rules → AI (now gated/redacted) → transactional persistence → API → extension recovery from
`chrome.storage`. Region gating is stored on the analysis at enqueue, so retries keep the same decision. A real
crawl could not run here: this container cannot reach the public internet or the production host. The owner's
own run on a real site (previous build) and the PR #11/#15 Tartine E2E remain the live evidence.

## Result Integrity

Unchanged: API, PDF and extension read the same persisted rows; partial results list their reason; no AI text is
fabricated when AI is skipped or fails (tests in `packages/analysis`, `apps/web`, `apps/extension`).

## PDF Export

Reviewed, not rewritten: owner org scoping, guest scoping by `guestSessionId`, guests and client copies never get
pitches, only completed/partial reports export, rate limited, `no-store`.

## Production Configuration

Verified from code: API origin and app URL baked at build (`VITE_*`), HTTPS-only host permission, session cookie,
inline worker on Vercel. Not verifiable from here (no Vercel access): the live values of `SITE_ADMIN_EMAILS`,
Stripe and Resend. New optional variable: `GEMINI_API_TIER` (leave unset for the free tier).

## Store Listing

`docs/chrome-web-store/LISTING.md` now names Google Gemini and its free-tier terms, the region limit, the support
form and every dashboard field, matching the policy.

## Screenshots

Three 1280x800 RGB (no alpha) screenshots from PR #20: real ready-state captures (light, dark) and the result view.
They predate the one-line fine-print change under Analyze; everything else shown is current.

## Icons

16/24/32/48/128 Signal P PNGs in the ZIP, referenced by the manifest; store icon 128x128 with padding.

## Final Build

`pnpm install --frozen-lockfile`, `prisma:generate`, `prisma:validate`, `lint`, `typecheck`, `format:check`,
`test` (424 tests, all passing), web build, worker build, extension local and production builds: all pass.
`prisma:migrate:status` not run (no database here); this change adds no migration.
`pnpm audit --prod`: 1 high advisory, GHSA-mrhx-c7xc-m3w5 in `zod` (<4.6.6, unreviewed, unbounded issue
accumulation for very large arrays). Pre-existing, not in the extension bundle's request path, and limited on the
server because `parseJson` rejects bodies over the JSON size cap before Zod runs. The zod 3→4 upgrade stays on the
backlog (already listed in PR #3); it does not block the store release.

## Final ZIP

`prospectai-extension-0.1.1.zip`, 12 files (manifest, loader, 4 assets, popup.html, 5 icons), no `.env`, maps,
tests, `.vite` or `node_modules`. sha256 `5cd5d5b3e8a3e75a559bd03fe0796a44858614065a6bf50699f2d4013b2e8ede`.

## Chrome Manual Verification

The exact ZIP was unzipped and loaded in Chromium: real toolbar popup opens at 640px (no collapse), and the ready,
progress, completed and partial screens render in light and dark (API mocked). A signed-in analysis against
production with the new code needs the deployed branch.

## Automated Verification

See Final Build. New tests: `packages/ai/test/data-policy.test.ts`, `apps/web/lib/extension-redirect.test.ts`,
`apps/web/lib/support.test.ts`, `apps/web/components/legal-pages.test.tsx`.

## Git Commit

See the pull request for this branch.

## Submission Status

**DRAFT.** Not uploaded, not submitted (Chrome blocks automation on Web Store pages and this session has no
dashboard credentials).

## Remaining Manual Owner Inputs

1. Merge the PR and let Vercel deploy production; confirm `/privacy` shows "Last updated 9 December 2026".
2. Make sure your verified account email is in `SITE_ADMIN_EMAILS` in Vercel so you can read `/admin/support`.
3. In the dashboard: upload the ZIP, paste the listing and privacy answers from `LISTING.md`, tick the three
   certifications, Save draft, wait for the package to process, then Submit for review.

## Final Decision

SUPERSEDED BY ADMIN PRODUCTION VERIFICATION BELOW

## Admin 500 Root Cause

Prisma Client 6.14 failed to initialize in the Vercel admin page functions because their deployment
bundles lacked `libquery_engine-rhel-openssl-3.0.x.so.node`. The schema already generates the Vercel
binary target. Next.js explicitly included the generated client files for API routes only.

## Evidence

Vercel production deployment `338fd489b325371bb311f5ebb093be4388f53b86` logged
`PrismaClientInitializationError` on admin page requests and named the missing engine.
Requests to all three admin routes carrying an invalid session cookie returned HTTP 500. Cookie-free requests
to all three admin routes returned HTTP 307 to login. A cookie triggers the Prisma session lookup
before the visitor's identity can be established. No route middleware handles these requests.
The admin layout renders the shell and each protected page awaits the shared authorization guard
before reading its content. The guard calls Next.js redirects outside any catch block.

## Files Changed

- `apps/web/next.config.ts`
- `apps/web/lib/site-admin.test.ts`
- `.github/workflows/ci.yml`
- `tests/integration/admin-build-traces.mjs`
- `tests/integration/admin-runtime.mjs`
- `tests/README.md`
- `docs/chrome-web-store-final-release-audit.md`

## Fix

Include the generated Prisma Client files in the Next.js output traces for `/admin` and its
descendants. The existing API trace coverage remains in place. The Vercel build already runs
Prisma generation. This fix requires no schema migration.

## Security Impact

Admin pages and server actions continue to require an active, unrevoked session and a verified
email on the site-wide allowlist. The guard reads `prospectai_session` before using
`SESSION_SECRET` to hash the token for the database lookup. The shared authentication loader
also requires `EXTENSION_TOKEN_PEPPER`. Prisma needs `DATABASE_URL`. All four configuration names,
including `SITE_ADMIN_EMAILS`, are present in Vercel. Values were left masked.
The allowlist uses comma-separated, trimmed, case-insensitive entries. A missing or empty
allowlist grants nobody access. The support inbox is site-wide and requires the same site admin
authorization for reads and status changes.

## Regression Tests

CI checks the production route manifests for the Vercel Prisma engine. The local HTTP harness
covers cookie-free visitors, invalid and expired sessions, verified non-admins and verified admins
on all three routes. It also submits a synthetic support request through the public API and
checks that only the authorized inbox renders it. The allowlist unit tests cover missing, empty,
malformed and whitespace-padded configuration.

Lint, typecheck, formatting, all 427 unit tests, the monorepo build, Prisma validation, and
`git diff --check` passed. All seven migrations applied to disposable local PostgreSQL and
migration status was up to date. The built route traces included the RHEL engine for all four
protected admin pages. The production-mode HTTP harness passed all session cases on each of
the three requested routes and confirmed the contact-to-inbox flow. With the database stopped,
cookie-free requests to all three routes still redirected to login.

## Production Deployment

The fix was pushed to `main` in `ee5a415ffcb2ca0628a1d0c6a1b55c30f60525b7`.
The follow-up `22aa73192370725216c93651ece7d29b0822836e` normalized test file line endings.
[Vercel marked that production deployment Ready](https://vercel.com/dev-x15/prospectai-ysyd/13gs3g8N5HTpogEkCqRqHet5RrBZ)
and assigned the existing `prospectai-ysyd.vercel.app` domain.

## Production Verification

Each of `/admin`, `/admin/support`, and `/admin/faq` returned 307 to login without a cookie
and 307 to `/admin/denied` with an invalid cookie. The available browser session also landed on
the denied page for all three routes. Vercel runtime logs showed the expected 307s for the
post-deployment probes, with no 500 in those request rows.

The homepage, pricing, `/app`, `/app/research`, `/app/analyses`, `/app/leads`,
`/app/settings`, login, privacy, contact, and `/api/health/live` returned HTTP 200.
Liveness returned `{"status":"ok","service":"web"}`.

## Remaining Issues

An interactive sign-in with the verified, allowlisted production account is required to confirm
access to the dashboard, support inbox, and FAQ editor in production. The contact submission to
authorized inbox flow passed against local PostgreSQL.

## Final Release Status

**BLOCKED pending configured-admin verification.** Chrome Web Store submission remains on hold.
