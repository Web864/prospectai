# Chrome Web Store listing: ProspectAI

Package: `prospectai-extension.zip` (version 0.1.0) for `https://prospectai-ysyd.vercel.app`.

```text
sha256  4bc2dc61c8638ef6d2703a362ab102f1fced9cb7883ae8aef75bd0956871cc1d
```

Rebuild (a rebuild changes the checksum):

```bash
VITE_APP_URL=https://prospectai-ysyd.vercel.app \
VITE_API_BASE_URL=https://prospectai-ysyd.vercel.app/api/v1 \
pnpm --filter @prospectai/extension build:production
```

Then zip the contents of `apps/extension/dist-production` (without `.vite/`) so `manifest.json` is at the root.

Store images (Signal P logo): `store-icon-128x128.png` (listing icon, 96px artwork with 16px padding),
`promo-tile-440x280.png` and three 1280x800 screenshots (24-bit PNG, no alpha). Screenshots 1 and 2 use real popup
captures kept in `source/`. Regenerate them after a logo or popup change with
`apps/extension/scripts/store-assets.cjs` (usage in the file header).

## Owner decisions needed before submitting for review

1. **Support email.** `SUPPORT_EMAIL` is not set in production, so `/contact` says no address is configured and
   the privacy policy has no way to reach you. Choose a public address and set it in Vercel.
2. **Gemini free tier and regions.** Google's Gemini API terms (effective 23 March 2026) allow only paid services
   when an app is offered to users in the EEA, Switzerland or the UK, and say not to send sensitive, confidential
   or personal information to unpaid services. Retrieved web pages can contain business contact details. Without
   paid billing, exclude those regions under Distribution (this does not restrict the website itself), or turn AI
   off. Source: https://ai.google.dev/gemini-api/terms
3. **Privacy policy sign-off.** `/privacy` still says “Draft pending legal review”. Remove that notice only after a
   real review.
4. **Limited Use statement.** The Chrome Web Store User Data Policy expects the privacy policy to state that use
   of user data complies with it, including the Limited Use requirements. It is deliberately not written yet:
   it is your attestation, and point 2 affects whether it is true.
5. **Certifications** on the Privacy practices tab and the developer agreement are yours to tick.

## Store listing tab

- **Name:** ProspectAI – Website Prospect Analyzer (from the manifest)
- **Summary:** Analyze a prospect’s website in one click: scores, evidence-backed problems and the services you can
  pitch.
- **Category:** Productivity → Tools
- **Language:** English
- **Description:**

  > ProspectAI helps freelancers and agencies decide which businesses to pitch.
  >
  > Open a public business website, click the ProspectAI icon and choose Analyze. ProspectAI's server fetches a few
  > public pages of that site, checks them for issues such as SEO, accessibility, conversion and trust problems,
  > and shows:
  >
  > • An opportunity score calculated by transparent rules from page evidence
  > • The top problems found
  > • A suggested next step for your outreach
  >
  > Try a few analyses as a guest. Create a free account to save prospects, see every finding with its evidence
  > and draft a pitch with AI.
  >
  > AI text comes from a third-party AI service. If that service is busy, the result is marked “Partial result”:
  > scores and evidence are still shown, without the AI text. Review AI drafts before you send them.
  >
  > Privacy: the extension reads only the address of the tab you are on, when you open it, and sends that address
  > to ProspectAI only when you click Analyze. It does not track browsing or read page content in your browser.

- **Icon:** 128x128 from the package
- **Screenshots (1280x800):** `screenshot-1-ready-light-1280x800.png`, `screenshot-2-ready-dark-1280x800.png`,
  `screenshot-3-result-1280x800.png` (upload in this order)
- **Small promo tile (440x280):** `promo-tile-440x280.png`
- **Homepage URL:** https://prospectai-ysyd.vercel.app
- **Support URL:** https://prospectai-ysyd.vercel.app/contact (only after decision 1)

## Privacy practices tab

- **Single purpose:** Analyze the website in the active tab, when the user asks, and show prospecting information
  (scores, issues and suggested services) about that business.
- **Permission justifications:**
  - `activeTab`: read the address of the current tab only after the user clicks the toolbar icon.
  - `storage`: keep the sign-in session or guest token, the in-progress analysis and the theme choice.
  - `identity`: open the ProspectAI sign-in window (`chrome.identity.launchWebAuthFlow`).
  - `alarms`: check while an analysis is running so the icon badge shows when it is ready.
  - Host permission `https://prospectai-ysyd.vercel.app/*`: call the ProspectAI API.
- **Remote code:** No. All scripts are packaged; the CSP is `script-src 'self'`.
- **Data usage:** tick **Authentication information** (session and guest tokens) and **Web history** (the address
  of the page the user chooses to analyze).
- **Privacy policy URL:** https://prospectai-ysyd.vercel.app/privacy

## After the first upload

1. Set `EXTENSION_ALLOWED_IDS=<item id>` in Vercel (Production, `prospectai-ysyd`) and redeploy. Until then any
   extension could request sign-in codes.
2. Publish to **Trusted testers** or **Unlisted** first, install from the store, sign in and generate one pitch
   (that last step has been tested only on a local copy), then switch to **Public**.
