# Chrome Web Store optimization

Item: `ocdpdgelbcofmnocndlnjmdakokpanpd`. Published name: **ProspectAI – Website Prospect Analyzer**.
The live listing page could not be read from this environment (the store disallows automated fetchers),
so the "current" text below is the copy recorded in `docs/chrome-web-store/LISTING.md` on 2026-12-09.
Compare it with the dashboard before pasting.

## What Google says ranks and converts (official guidance)

- Store search uses a heuristic that includes **ratings and usage** (installs compared with uninstalls over
  time) plus a clear purpose and good onboarding. Listing text helps users choose; it is not a lever to
  stuff.
- **Summary**: 132 characters, plain text, shown in search results: put the main use first.
- **Keyword spam is a policy violation**: no keyword lists, no competitor/brand lists, no keyword repeated
  more than five times, no unattributed testimonials.
- Screenshots: 1 to 5 at 1280x800 (or 640x400), full bleed, current UI. Small promo tile 440x280; marquee
  1400x560 is used only if featured. A YouTube video can be added.
- Fill the website and support URL fields.

Sources: developer.chrome.com/docs/webstore/best-listing and /program-policies/listing-requirements.

## Title options

The title comes from the manifest `name` (max 75 characters). Renaming needs the owner's approval.

| Option                                                                                             | Characters | Pros                                                                                     | Cons                                                            |
| -------------------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| **A. ProspectAI – Website Prospect Analyzer** (current, recommended unless the owner wants change) | 38         | Brand kept; "prospect" + "website" + "analyzer" describe the job; no relaunch cost       | "Prospect analyzer" is not a phrase people search               |
| B. ProspectAI – Website Audit for Client Prospecting                                               | 50         | Contains "website audit", the phrase competitors and searchers use; matches site tagline | Longer; changes the published name                              |
| C. ProspectAI – Website Audit & Lead Prospecting                                                   | 46         | "website audit" + "lead"                                                                 | "Lead" may imply contact finding, which the product does not do |
| D. ProspectAI: Website Audit & Pitch Builder                                                       | 42         | Names the unique pitch step                                                              | Pitch needs an account; may over-promise for guests             |
| Rejected: anything with "SEO Checker", "Email Finder", competitor names                            | —          | —                                                                                        | Misleading or policy risk                                       |

## Summary (shipped in manifest v0.1.2)

> Audit any business website in one click: SEO, mobile, accessibility and conversion issues, an opportunity score and what to pitch.

130 characters. Previous (113): "Analyze a prospect’s website in one click: scores, evidence-backed problems and the services you can pitch."
Why: names the check types people search for, keeps "one click", keeps the selling outcome. A test
(`apps/extension/src/manifest-listing.test.ts`) keeps it within 132 characters with no repeated keyword.

## Detailed description (production-ready, paste into the Store listing tab)

Keyword counts checked (excluding the three URLs at the end): "ProspectAI" 3, "website" 3, "audit" 2; no keyword above five. All claims match the code and
the privacy policy as of 2026-12-10.

```text
ProspectAI is a website audit tool for freelancers, web design and SEO agencies, AI automation consultants and sales teams who need to decide which businesses to pitch, and what to say.

Open a business website, click the ProspectAI icon and choose Analyze. our server checks a few public pages of that site and shows you:

• An opportunity score calculated by transparent rules from what it found
• The top problems, each with the page and the evidence behind it
• The services you could offer and a suggested next step for your outreach
• A downloadable PDF audit report

WHAT IT CHECKS
SEO (page title, meta description, H1), mobile viewport, accessibility (image alt text, form labels, page language), conversion (clear call to action, contact path), trust (sharing metadata), content structure, HTTPS and response speed.

WHO IT'S FOR
• Web designers finding sites that need a rebuild
• SEO agencies that want a specific opening line instead of "your SEO could be better"
• AI automation consultants looking for missed enquiries
• Sales teams who want context before a call

FREE TO START
Try a few analyses as a guest, no account needed. Create a free account to save prospects, see every finding with its evidence, draft a pitch with AI and track leads in your workspace.

AI, TRANSPARENTLY
Scores and findings come from rules, not AI. Business summaries and pitch drafts are written with Google Gemini from public website text, with email addresses and phone numbers removed and never your account details. ProspectAI uses Gemini's free tier, under which Google may use that content to improve its products and human reviewers may read it. AI text is not available in the EEA, Switzerland and the UK; there, and whenever the AI service is busy, you get a "Partial result" with scores and evidence. Review AI drafts before you send them.

PRIVACY AND PERMISSIONS
The extension has no content scripts and does not run on the pages you browse. It reads the address of the current tab only when you open it, and sends that address to our server only when you click Analyze. It does not track browsing or read your history. Permissions: activeTab, storage, identity (sign-in) and alarms (the "ready" badge).

Learn more: https://prospectai-ysyd.vercel.app/chrome-extension
Privacy policy: https://prospectai-ysyd.vercel.app/privacy
Support: https://prospectai-ysyd.vercel.app/contact
```

When a custom domain is connected, replace the three URLs.

## Other listing fields

| Field                  | Recommendation                                                                                                                                                                                     | Owner action?                                   |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Category               | Productivity → **Tools** (current). Alternative: "Workflow & planning". Keep Tools: competitors (SEO audit tools) sit there                                                                        | No                                              |
| Language               | English only until the UI is translated                                                                                                                                                            | No                                              |
| Icon                   | Signal P 128x128 (96px art + 16px padding) already compliant                                                                                                                                       | No                                              |
| Screenshots            | Add 3 more to reach 5: (3) a **real** completed result (not the mocked one), (4) the PDF report, (5) the workspace lead/pitch view. Add one short caption band per shot; no ratings or "#1" claims | Yes: capture from a real analysis on production |
| Small promo tile       | Existing 440x280 is fine                                                                                                                                                                           | No                                              |
| Marquee 1400x560       | Optional; only used if featured                                                                                                                                                                    | Optional                                        |
| Video                  | 30 to 60 s screen recording: open a site → click → result → PDF. Upload to YouTube, add URL                                                                                                        | Yes                                             |
| Website / Homepage URL | `/` and verify the domain in Search Console so the store shows it as verified ("Official URL")                                                                                                     | Yes                                             |
| Support URL            | `/contact`                                                                                                                                                                                         | Done                                            |
| Privacy policy         | `/privacy`                                                                                                                                                                                         | Done                                            |
| In-app purchases       | Tick only when Stripe checkout is live (see LISTING.md)                                                                                                                                            | Later                                           |

## Conversion and retention levers (product, not text)

- **Onboarding**: the popup already detects unsupported pages (chrome://, local network, store pages). Next:
  a first-run hint on install (open `/chrome-extension#how-to-use` once via `chrome.runtime.onInstalled`
  with reason `install`). Not implemented here because it changes first-run behaviour: owner's choice.
- **Pinning**: the how-to on `/chrome-extension` tells users to pin the icon; unpinned extensions get used less.
- **Uninstall feedback**: `chrome.runtime.setUninstallURL` to a short `/contact?topic=uninstall` form would
  explain churn. Needs a privacy-policy line first. Owner's choice.
- **Ratings**: ask only real users, after a successful analysis, with a link to the store reviews tab. Never
  incentivize or gate reviews (store policy). Not implemented: owner's choice on timing and copy.

## Release steps (owner)

1. `pnpm --filter @prospectai/extension build:production` with production URLs (see LISTING.md).
2. Zip `dist-production` (no `.vite/`), upload as version 0.1.2.
3. Paste the description above; check the summary updated from the manifest.
4. Submit for review. Nothing in permissions changed, so no new justification is needed.
