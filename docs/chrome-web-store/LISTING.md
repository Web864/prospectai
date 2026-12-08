# Chrome Web Store listing: ProspectAI

Package: `prospectai-extension.zip` (built from `apps/extension`, version 0.1.0) for
`https://prospectai-ysyd.vercel.app`. Rebuild with:

```bash
VITE_APP_URL=https://prospectai-ysyd.vercel.app \
VITE_API_BASE_URL=https://prospectai-ysyd.vercel.app/api/v1 \
pnpm --filter @prospectai/extension build:production
```

Then zip the contents of `apps/extension/dist-production` (without `.vite/`) so `manifest.json` is at the root.

## Store listing tab

- **Name:** ProspectAI – Website Prospect Analyzer (from the manifest)
- **Summary (manifest description, 112 characters):** Analyze a prospect’s website in one click: scores,
  evidence-backed problems and the services you can pitch.
- **Category:** Productivity → Tools (or Business tools)
- **Language:** English
- **Description:**

  > ProspectAI helps freelancers and agencies decide which businesses to pitch.
  >
  > Open any public business website, click the ProspectAI icon and choose Analyze. ProspectAI fetches up to a few
  > public pages of that site, checks them for SEO, mobile, accessibility, conversion and trust issues, and shows:
  >
  > • An opportunity score calculated by transparent rules from real page evidence
  > • The top problems found, with the evidence behind each one
  > • A suggested next step for your outreach
  >
  > Try three analyses as a guest without an account. Create a free account to save prospects, see every finding,
  > download a PDF report and draft a tailored pitch.
  >
  > Privacy: the extension only reads the address of the tab you are on, and only when you click Analyze. It does
  > not track browsing, read page content in your browser or run in the background on other sites.

  Only add “AI-written business summary and pitch” to the description once an AI provider key is configured in
  production. Until then analyses are labelled “Partial result” and contain no AI output.

- **Icon:** 128x128 from the package (`src/icons/icon-128.png`, 96px artwork with 16px padding)
- **Screenshots (1280x800):** `screenshot-1-ready-1280x800.png`, `screenshot-2-result-1280x800.png`.
  Screenshot 2 shows the “AI not configured” notice; retake it after AI is enabled.
- **Small promo tile (440x280):** `promo-tile-440x280.png`
- **Homepage URL:** https://prospectai-ysyd.vercel.app
- **Support URL:** https://prospectai-ysyd.vercel.app/contact

## Privacy practices tab

- **Single purpose:** Analyze the website in the active tab, when the user asks, and show prospecting
  intelligence (scores, issues and suggested services) about that business.
- **Permission justifications:**
  - `activeTab`: read the address of the current tab only after the user clicks the toolbar icon, so it can be
    analyzed.
  - `storage`: keep the sign-in session or guest token, the in-progress analysis and the theme choice.
  - `identity`: open the ProspectAI sign-in window (`chrome.identity.launchWebAuthFlow`) and receive the
    authorization code.
  - `alarms`: check every 30 seconds while an analysis is running, so the icon badge shows when it is ready
    after the popup is closed.
  - Host permission `https://prospectai-ysyd.vercel.app/*`: call the ProspectAI API. No other host.
- **Remote code:** No. All scripts are packaged; CSP is `script-src 'self'`.
- **Data usage disclosures (tick):**
  - Authentication information (session tokens for the user’s ProspectAI account)
  - Web history: the address of the one page the user chooses to analyze is sent to ProspectAI. Declaring it is
    the cautious choice, even though browsing is never tracked.
  - Not sold to third parties; not used for unrelated purposes; not used for creditworthiness.
- **Privacy policy URL:** https://prospectai-ysyd.vercel.app/privacy (currently marked “Draft pending legal
  review”; finalize it before public release).

## After the first upload

1. Copy the item ID from the dashboard and set `EXTENSION_ALLOWED_IDS=<item id>` in Vercel (Production) for
   the `prospectai-ysyd` project, then redeploy. Until then any extension could request sign-in codes.
2. Publish as **Unlisted** or to **Trusted testers** first, install from the store, run a guest analysis and a
   sign-in, then switch to **Public**.
