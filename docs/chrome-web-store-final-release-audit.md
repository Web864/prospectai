# ProspectAI — Final Chrome Web Store Release Audit

Audit date: 2026-12-09. Scope of this pass: extension source, manifest definition, release scripts, store assets,
the live `/privacy` and `/contact` pages, and current Chrome Web Store policy. **Not completed in this
environment:** production build, ZIP, tests, installation, real-Chrome run, Developer Dashboard review (see
"Automated Verification" and "Real Chrome Verification").

## Executive Verdict

**BLOCKED** (decision rule: **YELLOW — EXTERNAL/MANUAL BLOCKER**, plus an unverified build).

No submission was made. Final state: **NOT SUBMITTED** (not even uploaded from here). I did not click anything in the
Developer Dashboard.

## Current Version

`apps/extension/package.json` and the manifest: `0.1.0`. Store version unknown (dashboard unreadable, see I-06).

## Git Commit

Audited `main` at `696dd6e` ("Merge pull request #19 …"), working tree clean at clone time. This report is added on
branch `claude/cws-final-audit`.

## Production Package

**None produced here.** `docs/chrome-web-store/LISTING.md` records a checksum (`4bc2dc61…cc1d`) for an earlier
`prospectai-extension.zip`, but that ZIP is not in the repository, so it cannot be tied to this commit. The final ZIP
must be rebuilt and re-checksummed on the machine that has dependencies (command in "Manual Steps Remaining").

## Extension ID

Dashboard URL shows item ID `ocdpdgelbcofmnocndlnjmdakokpanpd`. Confirm it on the dashboard before putting it in
`EXTENSION_ALLOWED_IDS`.

## Chrome Architecture

Manifest V3, toolbar **popup** (`src/popup.html`, React 19), module service worker, **no content scripts, no side
panel, no externally_connectable**. Built with Vite + `@crxjs/vite-plugin` (a beta, `2.0.0-beta.28`).

## Manifest Audit

From `apps/extension/manifest.config.ts` (the built `manifest.json` itself was not inspected):

- `manifest_version: 3`, `minimum_chrome_version: 120` (needed for the 30 s alarm period), CSP
  `script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'` (no `unsafe-eval`, no remote code).
- Icons 16/32/48/128 present; action icons 16/24/32.
- Manifest name is "ProspectAI – Website Prospect Analyzer" (the store name is taken from it). Fine, but it differs from
  the plain "ProspectAI" in the brief; decide deliberately.
- Only needed fields present. PASS on paper.

## Permission Audit

| Permission | Used by | Verdict |
| --- | --- | --- |
| `activeTab` | `chrome.tabs.query` in `popup-app.tsx` reads the tab URL after the user opens the popup | Needed. Matches Chrome's own description of `activeTab` as temporary access after user invocation. |
| `storage` | job recovery, tokens, theme (`job-store.ts`, `api-client.ts`) | Needed. |
| `identity` | `launchWebAuthFlow` in `service-worker.ts` | Needed for PKCE sign-in. |
| `alarms` | 30 s job check so the badge updates while the popup is closed | Needed for the closed-popup completion badge; the only "convenience" permission. Justified in LISTING.md. |

No `tabs`, `scripting`, `<all_urls>`, `webRequest`. `chrome.tabs.create` needs no permission. PASS.

## Host Permission Audit

Exactly one: the API origin derived from `VITE_API_BASE_URL`. `build-environment.ts` rejects non-HTTPS, loopback,
credentials and query strings in production mode, and `verify-release.mjs` requires exactly one HTTPS, non-wildcard host.
Good design. Whether the *built* manifest says `https://prospectai-ysyd.vercel.app/*` was not verified here.

## Service Worker Audit

Read in full. Positives: listeners registered at top level; no state in globals; job state re-read from
`chrome.storage.local`; alarm re-created idempotently (`ensureWatch`); sender check on `onMessage`; sign-in runs in the
worker so closing the popup cannot kill it; `storage.session` access level set to trusted contexts.
Observation (low): `ensureWatch` on `onStartup`/`onInstalled` only; if Chrome clears alarms after an extension update the
`storage.onChanged` path and the next popup open both re-arm it, so recovery is covered.

## Authentication Audit

PKCE (S256 pair), `state` bound to the server-issued request ID, redirect origin checked, one-time code exchange,
rotating refresh tokens with a cross-context Web Lock, guest token in storage, sign-out revokes server-side and clears
local keys. Access/refresh tokens live in `chrome.storage.local` (readable only by extension contexts; no content
scripts). Acceptable for an extension; MV3 offers no safer persistent store. Server-side endpoints were **not** audited.

## Storage Audit

`chrome.storage.local`: `accessToken`, `refreshToken`, `accessTokenExpiresAt`, `sessionState`, `guestToken`,
`guestSessionId`, `privacyAcknowledged`, `activeAnalysis` (job ID, mode, URL, domain, status), `pendingAnalysisSubmission`
(idempotency key), `theme`, `lastConvertedAnalysisId`. `chrome.storage.session`: sign-in flow state. No `sync`, no
`localStorage`/`sessionStorage`, no cookies in extension code. Logout clears the account-scoped keys; jobs older than 24 h
are discarded. PASS.

## Security Audit

Extension side only: grep found no `innerHTML`, `dangerouslySetInnerHTML`, `eval`, `new Function`, `postMessage`,
`chrome.scripting`. No content scripts means hostile pages cannot reach extension messaging. Console logging is limited to
endpoint path and failure category (no tokens). **Not audited:** API authorization, SSRF defences, XSS in the web app,
`popup-app.tsx`/`views.tsx` rendering paths of server-supplied text (React escapes by default), prompt-injection
separation in the worker (item 23). These remain open and must not be called passed.

## Privacy Audit

Extension behaviour (reads active-tab URL on open; sends it only on Analyze) is accurately described in the listing text
and in the popup. The server then stores the URL plus fetched page text, scores and AI output, and may send up to 40,000
characters of page text to Google Gemini on the **unpaid** tier, where Google may use content to improve its products and
humans may review it (per the live `/privacy`). That is accurately disclosed on `/privacy` but is **not** stated in the
store description. Chrome's disclosure policy requires comprehensive disclosure of "all parties the user data will be shared
with". Recommend naming Google Gemini in the listing and the in-popup notice.
**REQUIRES LEGAL REVIEW** (privacy policy sign-off, Limited Use attestation, GDPR/EEA position).

## Analysis Flow Audit

Extension-to-API half verified by reading: detection → confirm → submission lock (`navigator.locks`) → idempotency key
reused until the accepted job is stored → job ID persisted → badge/alarm polling → terminal status. API, PostgreSQL job,
worker, crawler, scoring, AI and persistence were **not** read in this pass; existing repo docs (`analysis-job-root-cause.md`,
`analysis-progress-runtime-qa.md`) were not re-verified.

## Progress / Recovery Audit

Structurally sound for the extension: the job ID survives popup close, service-worker stop and browser restart; the worker
re-polls the real job endpoint; transient failures keep state; 404 clears it. Duplicate-job protection is by lock plus
idempotency key. Not executed (tests could not run).

## Production Configuration Audit

Design is correct (production mode refuses localhost/HTTP; release script scans built JS/HTML/JSON for local origins,
secret-shaped strings and `eval`). **The built package was not scanned**, so this is unverified. Repo tracks no `.env`,
no `.map` files.

## Build Audit

**Not run.** `node_modules` is absent and this workspace has no access to the npm registry (`ENOTFOUND registry.npmjs.org`),
so `pnpm install`, `tsc`, `vite build`, `vitest`, and `eslint` could not run. I will not report them as passing.

## ZIP Audit

Not performed (no build). The procedure in `LISTING.md` (zip the *contents* of `apps/extension/dist-production`, excluding
`.vite/`) is correct. After zipping, run `unzip -l` and confirm `manifest.json` is at the root with no `.vite`, `.map`, `.env`
or `node_modules`.

## Store Listing Audit

From `docs/chrome-web-store/LISTING.md` (dashboard fields not verifiable, see I-06): summary, description, category
(Productivity → Tools), language, homepage and privacy URL are drafted and accurate. **Support URL points at `/contact`,
which currently says no support address is configured.** Description discloses the 40k-character/third-party AI behaviour
only as "a third-party AI service".

## Screenshot Audit

Files meet the spec in Chrome's image guidance (1280×800, full bleed): both are 24-bit RGB PNG with no alpha. Viewed both:
real popup UI, branded consistently, readable, no fake features, fictional sample business (Acme). Weaknesses: only 2 of a
possible 5; they do not tell the Discover → Analyze → Understand → Opportunity → Action story; screenshot 1 has a large
empty white area in the popup and screenshot 2 is clipped at the bottom ("View prospect"). Not a rejection risk, a
conversion risk. The shown sample data ("88 of 100 analyses left") is demo data; consider labeling it as sample data.

## Icon Audit

`icon-16/24/32/48/128.png` exist with correct pixel sizes, RGBA PNG; the store icon is the same 128 px file. Visual quality at
16/32 px and light/dark toolbar contrast not inspected. LISTING.md says the icon is the "Signal P" logo; confirm this is the
approved final.

## Chrome Web Store Privacy Practices

Single purpose draft ("Analyze the website in the active tab, when the user asks, and show prospecting information…") is
narrow and consistent with behaviour. Permission justifications drafted for all four permissions plus the host.
Remote code: **No** is accurate (CSP `script-src 'self'`, no remote scripts in source). Certification of Limited Use compliance
is the owner's attestation and is currently unsupported by the privacy policy (no Limited Use statement).

## Data Disclosure

Draft ticks **Authentication information** and **Web history**. Recommend also considering **Personally identifiable
information** (email/name collected at sign-up through the extension flow) and re-checking whether stored page text counts as
**Website content** for the server-side flow. Answer from the backend's real behaviour, not for approval convenience.
Chrome's user-data policy also restricts collection of web browsing activity to what a user-facing feature needs and that is
prominently described; ProspectAI's click-to-analyze design fits that, provided the description says so (it does).

## In-App Purchase / Billing Disclosure

The extension opens `/app/billing` in a tab (`chrome.tabs.create`); payments happen on the website via Stripe, not in the
extension. Nothing is sold inside the extension. Confirm the dashboard payments/monetization answers match this. Billing server
code was not audited.

## Installation Verification

**NOT AVAILABLE.** No build to install.

## Real Chrome Verification

**BROWSER VERIFICATION — NOT AVAILABLE.** Claude in Chrome could not read or act on the open Developer Dashboard tab
(`get_page_text`, `read_page`, `computer` and `javascript_tool` all failed in the extension; Chrome does not let extensions
script Web Store pages). Still requires manual Chrome testing: every item in the Final Manual Checklist of the brief.

## Automated Verification

| Check | Result |
| --- | --- |
| `git diff --check` | pass |
| lint / typecheck / tests / builds / prisma / dependency audit / manifest validation of built output / ZIP inspection | **not run** (no dependencies, no registry access) |
| Static grep for risky APIs in extension source | pass |
| PNG dimensions/alpha check | pass |

## Issues Found

| ID | Severity | Evidence | Root cause | Fix | Verification | Remaining dependency |
| --- | --- | --- | --- | --- | --- | --- |
| I-01 | P0 | No `node_modules`; registry unreachable | Sandbox network policy | Run `pnpm install --frozen-lockfile`, full checklist, build, ZIP on your machine | Not done | Owner machine |
| I-02 | P0 | Live `/privacy` says "Draft pending legal review", no date, no Limited Use statement | Policy unreviewed | Legal/owner review; add Limited Use statement only if true; remove draft notice | Re-fetch `/privacy` | **REQUIRES LEGAL REVIEW** |
| I-03 | P0 | `/contact`: "support address has not been configured" | `SUPPORT_EMAIL` unset in Vercel | Set a real address, redeploy | Re-fetch `/contact` | Owner decision |
| I-04 | P0 | `/privacy`: unpaid Gemini tier; Google may train on and humans may read content; LISTING.md cites Google terms limiting unpaid use in EEA/CH/UK | Free-tier AI choice | Either exclude EEA/CH/UK in Distribution, turn AI off, or move to paid Gemini; I did not independently verify Google's terms text | Dashboard distribution list | Owner decision; you stated no paid tier, so region exclusion or AI-off is the free path |
| I-05 | P1 | LISTING.md "After the first upload" | `EXTENSION_ALLOWED_IDS` not set | Set to the store item ID, redeploy | Sign-in works from the store build | After first upload |
| I-06 | P1 | Dashboard tools failed | Web Store pages block extension scripting | Review fields manually | — | Owner |
| I-07 | P2 | Listing only says "a third-party AI service" | Incomplete third-party disclosure | Name Google Gemini in description and popup notice | Re-read listing | Owner |
| I-08 | P2 | Data-usage draft omits PII | Possible under-disclosure | Decide against backend behaviour | Dashboard | Owner/legal |
| I-09 | P2 | 2 screenshots; blank area / clipping | Asset generation | Regenerate up to 5 story screenshots via `store-assets.cjs` | Re-inspect | Optional |
| I-10 | P3 | `@crxjs/vite-plugin` is a beta | Dependency choice | Pin kept; verify the built manifest and bundle | Built-package scan | I-01 |
| I-11 | Open | Backend, worker, prompt injection, API authz not audited | Out of this pass | Separate audit | — | — |

## Fixes Implemented

None to code. Only this report was added.

## Final Test Results

See "Automated Verification". No test suite was executed.

## Submission Status

**NOT SUBMITTED.** State: DRAFT item exists in the dashboard (per the open tab); upload and content state unknown.

## Manual Steps Remaining

1. On your machine: `git pull`, `pnpm install --frozen-lockfile`, then lint, typecheck, test, `prisma:validate`,
   `pnpm audit --prod`, and
   `VITE_APP_URL=https://prospectai-ysyd.vercel.app VITE_API_BASE_URL=https://prospectai-ysyd.vercel.app/api/v1 pnpm --filter @prospectai/extension build:production`.
2. Zip the contents of `apps/extension/dist-production` (no `.vite/`), run `unzip -l`, record `sha256sum`.
3. Load unpacked in Chrome; run the manual checklist, including popup width, close/reopen recovery, partial result, sign-in,
   sign-out; check the service-worker console for errors and DevTools Network for localhost requests.
4. Fix I-02, I-03, I-04, then redeploy the web app.
5. Dashboard: confirm 2-step verification and publisher; upload ZIP; fill Store listing and Privacy practices from
   `LISTING.md` (with I-07/I-08 changes); set Distribution (regions per I-04) and visibility (Trusted testers or Unlisted
   first); click **Submit for review**. Expected: status "Pending review".
6. Set `EXTENSION_ALLOWED_IDS` (I-05) and redeploy.

## Review Risks

Privacy policy marked draft and lacking Limited Use text; no working support contact; undisclosed named AI recipient;
unpaid-tier data use; beta bundler plugin; unverified built manifest.

## Final Decision

**RED/YELLOW — NOT READY.** Code design for the extension looks clean and least-privilege, but the release is blocked by
owner-only items (I-02 to I-04) and by an unverified, unbuilt package (I-01). It does not qualify as READY FOR MANUAL
SUBMISSION until the build, ZIP and manual Chrome checks pass on a machine with dependencies.

## Sources

- https://developer.chrome.com/docs/webstore/images
- https://developer.chrome.com/docs/webstore/cws-dashboard-listing
- https://developer.chrome.com/docs/webstore/cws-dashboard-privacy
- https://developer.chrome.com/docs/webstore/program-policies/limited-use
- https://developer.chrome.com/docs/webstore/program-policies/privacy
- https://developer.chrome.com/docs/webstore/program-policies/disclosure-requirements
- https://developer.chrome.com/docs/webstore/troubleshooting
- https://developer.chrome.com/docs/webstore/publish
- Not researched this pass: Publish API, content rating, 2-step verification pages, MV3 remote-code page.
