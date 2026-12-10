# Chrome Web Store listing: ProspectAI

Store item: **ocdpdgelbcofmnocndlnjmdakokpanpd** (“ProspectAI – Website Prospect Analyzer”, status Draft on
2026-12-09, from the Developer Dashboard). Production web app and API: `https://prospectai-ysyd.vercel.app`.

Package: `prospectai-extension-0.1.1.zip` (manifest version 0.1.1).

```text
sha256  5cd5d5b3e8a3e75a559bd03fe0796a44858614065a6bf50699f2d4013b2e8ede
```

Rebuild (a rebuild changes the checksum because file times change):

```bash
VITE_APP_URL=https://prospectai-ysyd.vercel.app \
VITE_API_BASE_URL=https://prospectai-ysyd.vercel.app/api/v1 \
pnpm --filter @prospectai/extension build:production
cd apps/extension/dist-production
find . -path ./.vite -prune -o -type f -print | sort | sed 's#^\./##' | zip -X -q ../prospectai-extension-0.1.1.zip -@
```

`manifest.json` must be at the root of the ZIP and `.vite/` must not be included.

Store images (Signal P logo, all 24-bit PNG without alpha except the icon): `store-icon-128x128.png` (96px
artwork with 16px padding), `promo-tile-440x280.png`, and two 1280x800 screenshots made from real popup captures
kept in `source/`. The repository's screenshot 3 uses a mocked analysis response. Use a capture from a real
analysis if adding a result screenshot to the listing.

## Store listing tab

- **Name:** ProspectAI – Website Prospect Analyzer (from the manifest)
- **Summary:** Audit any business website in one click: SEO, mobile, accessibility and conversion issues, an
  opportunity score and what to pitch. (from the manifest, v0.1.2; see `docs/seo/CHROME_STORE_OPTIMIZATION.md`)
- **Category:** Productivity → Tools
- **Language:** English
- **Description:** v0.1.2 replacement text is in `docs/seo/CHROME_STORE_OPTIMIZATION.md`. Previous text:

  > ProspectAI helps freelancers and agencies decide which businesses to pitch.
  >
  > Open a public business website, click the ProspectAI icon and choose Analyze. ProspectAI’s server fetches a few
  > public pages of that site, checks them for issues such as SEO, accessibility, conversion and trust problems,
  > and shows:
  >
  > • An opportunity score calculated by transparent rules from page evidence
  > • The top problems found, each with its evidence
  > • The services you could sell and a suggested next step for your outreach
  > • A downloadable PDF report
  >
  > Try a few analyses as a guest. Create a free account to save prospects, see every finding with its evidence
  > and draft a pitch with AI.
  >
  > AI: business summaries and pitch drafts are written with Google Gemini. Only public website text is sent,
  > with email addresses and phone numbers removed, and never your account details. ProspectAI uses Gemini’s
  > free tier, under which Google may use that content to improve its products and human reviewers may read it.
  > AI features are not available in the EEA, Switzerland and the UK; there, and whenever the AI service is busy,
  > you get a “Partial result” with scores and evidence but no AI text. Review AI drafts before you send them.
  >
  > Privacy: the extension reads the address of the tab you are on only when you open it, and sends that address
  > to ProspectAI only when you click Analyze. It does not track browsing, read your history or read page content
  > in your browser. Full details: https://prospectai-ysyd.vercel.app/privacy

- **Icon:** `store-icon-128x128.png`
- **Screenshots (1280x800):** `screenshot-1-ready-light-1280x800.png`, `screenshot-2-ready-dark-1280x800.png`
- **Small promo tile (440x280):** `promo-tile-440x280.png`
- **Official URL:** optional; leave empty (it needs a site verified in Google Search Console).
- **Homepage URL:** https://prospectai-ysyd.vercel.app
- **Support URL:** https://prospectai-ysyd.vercel.app/contact (support form; requests appear at `/admin/support`
  for addresses in `SITE_ADMIN_EMAILS`)
- **Mature content:** No

## Privacy practices tab

- **Single purpose:** Analyze the website in the active tab, when the user asks, and show prospecting information
  about that business: evidence-based scores, the problems found and the services the user could pitch.
- **Permission justifications:**
  - `activeTab`: Read the address of the current tab only after the user clicks the toolbar icon, so the popup can
    show which site will be analyzed. Without it the extension cannot know which website the user wants analyzed.
  - `storage`: Keep the sign-in or guest token, the analysis in progress (so it survives the popup closing) and
    the light/dark theme choice in local extension storage.
  - `identity`: Open the ProspectAI sign-in page with `chrome.identity.launchWebAuthFlow` and receive the one-time
    PKCE authorization code on the extension’s own chromiumapp.org redirect.
  - `alarms`: While an analysis is running, check its status every 30 seconds in the background so the toolbar
    badge shows when the result is ready, even after the popup closes.
  - Host permission `https://prospectai-ysyd.vercel.app/*`: Call the ProspectAI API (start an analysis, poll its
    status, read results, sign in). It is the only host; the extension never accesses the websites themselves.
- **Remote code:** No, I am not using remote code. All JavaScript is packaged; the CSP is `script-src 'self'`.
- **Data usage — tick:**
  - **Personally identifiable information:** the account email address and optional name, and the email address
    a user gives in the support form.
  - **Authentication information:** session, access and refresh tokens and the guest token.
  - **Location:** the IP address (stored only as a one-way hash for rate limiting) and the country derived from
    it to decide whether AI processing is available.
  - **Web history:** the address of the page the user chooses to analyze, and their analysis history.
  - **Website content:** the text of the website the user asks to analyze, retrieved by ProspectAI’s server,
    stored with the analysis and sent (with contact details removed) to Google Gemini.
- **Data usage — do not tick:** Health information, Financial and payment information (Stripe handles payments
  on the website, never the extension), Personal communications, User activity (no clicks, keystrokes or
  scrolling are recorded).
- **Certifications (owner ticks all three):** no selling or transferring outside approved use cases; no use or
  transfer unrelated to the single purpose; no use for creditworthiness or lending. The privacy policy’s “Chrome
  Web Store User Data Policy” section states the matching Limited Use commitment.
- **Privacy policy URL:** https://prospectai-ysyd.vercel.app/privacy

## Distribution tab

- **Payments / in-app purchases:** leave “Contains in-app purchases” unticked while paid plans cannot be bought
  (Stripe is not configured in production). Tick it on the day Stripe checkout goes live, because the extension’s
  “See plans” button leads to paid plans sold through a third-party service.
- **Visibility:** Public. (Use Unlisted first only if you want a store-installed test before going public.)
- **Regions:** All regions. Users in the EEA, Switzerland and the UK can use scores and evidence; AI is turned off
  for them server-side, as the description says.

## Test instructions for the reviewer (Test instructions tab)

> No account is needed: open any public business website (for example https://www.tartinebakery.com), click the
> ProspectAI icon and choose Analyze. Guest analyses are limited to 3. To test sign-in, choose “Sign in or create
> account with email” in the popup and create an account; the confirmation email is not required for analysis.

Check the last sentence against production before pasting: if email verification becomes mandatory, give the
reviewer a test account instead.
