# SEO monitoring and analytics setup

Everything here needs account-owner access unless marked "done in code".

## Setup (owner)

| Tool                                          | Steps                                                                                                                                                                                                                                                                                                                                                                                                                 | Code support                                                           |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| **Custom domain** (prerequisite, costs money) | Buy a domain, add it to the production Vercel project, set `NEXT_PUBLIC_APP_URL` to it on **both** Vercel projects, redirect the `vercel.app` host to it (Vercel domain settings), rebuild the extension with the new URLs                                                                                                                                                                                            | Canonicals, sitemap, robots, llms.txt all follow `NEXT_PUBLIC_APP_URL` |
| **Google Search Console**                     | Add a Domain property (DNS) once on a custom domain; until then a URL-prefix property for `https://prospectai-ysyd.vercel.app/` using the HTML tag method: put the token in `GOOGLE_SITE_VERIFICATION`, redeploy, verify. Submit `/sitemap.xml`. Inspect `/`, `/chrome-extension`, `/features` and request indexing                                                                                                   | Done in code: `verification.google`                                    |
| **Bing Webmaster Tools**                      | Import from Search Console, or meta-tag method with `BING_SITE_VERIFICATION`. Submit the sitemap. Enable IndexNow later if publishing often                                                                                                                                                                                                                                                                           | Done in code: `msvalidate.01`                                          |
| **Chrome Web Store dashboard**                | Set the verified Official URL (requires the Search Console-verified site). Weekly: Stats → installs, uninstalls, weekly users, impressions → install conversion                                                                                                                                                                                                                                                       | —                                                                      |
| **Analytics**                                 | Choose one: (a) GA4, which needs a cookie consent banner for EEA/UK visitors and a CSP change (`script-src https://www.googletagmanager.com`, `connect-src https://*.google-analytics.com`); or (b) a cookieless tool such as Vercel Web Analytics (no CSP change needed for first-party script on Vercel; check its current docs). Tag the Add to Chrome clicks: every store link has `data-cta="install-extension"` | Not added: a consent and privacy-policy decision                       |
| **PageSpeed Insights / CrUX**                 | Run on production for `/` and `/chrome-extension` monthly; field data appears once traffic is enough                                                                                                                                                                                                                                                                                                                  | —                                                                      |

UTM for store traffic: add `?utm_source=chrome_web_store&utm_medium=listing` to the website link in the store
listing so site analytics can separate store visitors. The store itself reports its own traffic sources.

## Tracked keyword set

Start with the 19 targetable queries in KEYWORD_RESEARCH.md. Rankings come from Search Console's Performance
report (query + page filters), not from scraping Google, which its terms forbid. For Chrome Web Store search,
there is no official rank API: check by hand monthly in a signed-out window for rows 1, 2, 3, 6, 12 and
record position (or "not in first 30").

## Weekly report (15 minutes, Mondays)

1. Search Console → Performance, last 7 days vs previous 7: clicks, impressions, CTR, average position; top
   queries gaining and losing.
2. Pages → Indexing: new "Crawled – not indexed" or errors.
3. Store dashboard: installs, uninstalls, weekly users, listing impressions → installs.
4. Analytics: sessions from `chromewebstore.google.com`, AI referrers (chatgpt.com, perplexity.ai,
   copilot.microsoft.com, gemini.google.com, claude.ai), Add to Chrome clicks.

## Monthly report

- Keyword table: position by query (Search Console), new queries with ≥10 impressions (content ideas).
- Core Web Vitals (Search Console) and a Lighthouse run on 5 key pages, compared with PERFORMANCE_REPORT.md.
- Store: rating count/average, review themes, uninstall trend.
- AI answer spot check: ask ChatGPT (search on), Perplexity, Gemini and Copilot the same 5 prompts and record
  whether ProspectAI is mentioned and which URL is cited:
  1. "What is ProspectAI website audit?"
  2. "Chrome extension to audit a prospect's website for a sales pitch"
  3. "How can a web designer find clients using website audits?"
  4. "Alternatives to My Web Audit"
  5. "Is the ProspectAI Chrome extension safe?"
- Competitors: re-check the store listings in COMPETITOR_ANALYSIS.md for name, users, rating changes.

## Regression guards in code

- `components/seo-discoverability.test.tsx`: robots groups, preview noindex, llms.txt coverage, structured data
  types, breadcrumbs, extension page permissions match the manifest.
- `apps/extension/src/manifest-listing.test.ts`: store name, summary length, keyword repetition, permissions.
- Existing: metadata per public page, sitemap from `publicPages`, private routes `noindex`.
