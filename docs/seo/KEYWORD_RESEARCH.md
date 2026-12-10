# Keyword research and intelligence matrix (December 2026)

Research date: 2026-12-10. Builds on `docs/seo-keyword-map.md` (2026-12-01), which mapped site pages to
keywords. This file adds the Chrome Web Store and extension-intent layer.

## Data rules

- **Verified** in this file means observed directly on 2026-12-10: who ranks in US web search results for a
  query, what a competitor's store listing says, or a fact from this codebase.
- **No search volume, keyword difficulty, CPC or ranking position is verified for any term.** No keyword
  tool (Keyword Planner, Semrush, Ahrefs) and no Search Console data was available. Those columns say
  "not measured". Nothing is estimated as a number.
- **Opportunity**, **relevance** and **conversion potential** are judgements (H/M/L), based on how closely the
  query matches what the product does and on who already ranks. Treat them as hypotheses to check in
  Search Console after 4 to 8 weeks of indexing.
- **Current ranking: not measured** for every row. The site has no Search Console property yet.

## How real users describe the product (vocabulary)

People who need ProspectAI rarely know the name. From the competitor listings and the guides that rank for
client-acquisition queries, they describe the job as:

- _website audit_ / _site audit_ / _website analyzer_ / _website checker_ / _website grader_
- _SEO audit_ / _SEO checker_ (the most common store vocabulary, but SEO-only intent)
- _find clients_ / _get clients_ / _lead generation_ / _prospecting_ / _prospect research_
- _web design clients_, _SEO clients_, _AI automation clients_
- _cold email_, _outreach_, _pitch_, _proposal_
- _one click_, _current tab_, _Chrome extension_

Abbreviations and variants: "Prospect AI", "ProspectAI", "prospect ai extension", "prospectai chrome".
Likely misspellings: "prospetai", "propectai" (the owner's own folder is named `propectai`), "prospect-ai".
Do not put misspellings in visible copy; they only matter for monitoring brand queries.

## Intelligence matrix

Volume, competition and current rank: **not measured** for every row (see rules). Placement keys:
**T** store title, **S** store summary, **D** store description, **/x** website page.

| #   | Query                                                          | Intent         | Who ranks / competes (verified 2026-12-10)                                                                              | Opportunity                                        | Relevance       | Conversion | Placement                                    | Priority     |
| --- | -------------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | --------------- | ---------- | -------------------------------------------- | ------------ |
| 1   | ProspectAI / Prospect AI                                       | Navigational   | prospectai.com (contact finder + "Prospect AI" extension), Dataro ProspectAI, Reynolds Prospect AI, AI tool directories | L for bare brand, H for "ProspectAI website audit" | H               | H          | T, /, all titles                             | P1 (protect) |
| 2   | ProspectAI Chrome extension                                    | Navigational   | prospectai.com's "Prospect AI" extension (eijhlj…)                                                                      | M                                                  | H               | H          | T, /chrome-extension                         | P1           |
| 3   | website audit chrome extension                                 | Commercial     | Store: My Web Audit, SEO Quick Audit, OneClick SEO Audit, SEOptimer                                                     | M                                                  | H               | H          | S, D, /chrome-extension H1/title             | P1           |
| 4   | website audit tool for client prospecting                      | Commercial     | Few exact matches; Insites, SEOptimer pages                                                                             | H                                                  | H               | H          | /, D                                         | P1           |
| 5   | website audit for lead generation / agencies                   | Commercial     | Insites, SEOptimer, WooRank sales tools, MyWebAudit                                                                     | M                                                  | H               | H          | /features, D                                 | P1           |
| 6   | prospecting chrome extension for agencies                      | Commercial     | Prospect WP, SEOReseller Lead Finder, contact-finder extensions                                                         | M                                                  | H               | H          | D, /chrome-extension                         | P1           |
| 7   | analyze a business website in one click                        | Problem        | SEO one-click extensions                                                                                                | M                                                  | H               | H          | S ("in one click"), D                        | P2           |
| 8   | how to find web design clients                                 | Informational  | Shopify Partners, Wix Studio, Content Snare, Lindo, Prospeo                                                             | M (high competition)                               | M               | M          | /solutions#web-designers, blog pillar        | P2           |
| 9   | how to get SEO clients                                         | Informational  | Woodpecker, Snov.io, Surfer, Search Engine Land                                                                         | M                                                  | M               | M          | /solutions#seo-agencies, blog                | P2           |
| 10  | find clients for AI automation agency                          | Informational  | Skool, podcasts, OutlierKit, Indie Hackers; few product pages                                                           | H                                                  | M               | M          | /solutions#ai-automation-consultants, blog   | P2           |
| 11  | website audit cold email                                       | Informational  | Woodpecker ("client website audit cold emailing")                                                                       | H                                                  | H               | M          | /resources, blog                             | P2           |
| 12  | SEO audit chrome extension (free)                              | Commercial     | Dozens of SEO extensions                                                                                                | L (saturated, SEO-only intent)                     | M               | L          | D (once, naturally)                          | P3           |
| 13  | accessibility checker for prospects                            | Commercial     | Generic a11y checkers (WAVE, axe)                                                                                       | L                                                  | M               | L          | D mentions accessibility                     | P3           |
| 14  | opportunity score website                                      | Informational  | No clear owner                                                                                                          | H (low competition, low demand)                    | H               | M          | /how-it-works, /faq                          | P3           |
| 15  | My Web Audit alternative                                       | Comparison     | Listicles                                                                                                               | M                                                  | H               | H          | Blog comparison (no trademark in store copy) | P3           |
| 16  | Insites alternative for freelancers                            | Comparison     | Insites, listicles                                                                                                      | M                                                  | H               | H          | Blog comparison                              | P3           |
| 17  | what does a website audit check                                | Question / AEO | Semrush, Ahrefs, agency blogs                                                                                           | L (big sites)                                      | H               | L          | /faq, /chrome-extension FAQ                  | P3           |
| 18  | is a website audit extension safe / what permissions           | Question / AEO | Few direct answers                                                                                                      | H                                                  | H               | M          | /chrome-extension permissions table          | P2           |
| 19  | voice: "how do I check if a business website needs a redesign" | Voice / AEO    | Design blogs                                                                                                            | M                                                  | H               | M          | Blog how-to                                  | P3           |
| 20  | white label website audit report                               | Commercial     | Insites, Branded Audits                                                                                                 | —                                                  | L (not offered) | —          | **Do not target** (feature not offered)      | —            |
| 21  | email finder / lead finder extension                           | Commercial     | Hunter, Prospect AI, SEOReseller Lead Finder                                                                            | —                                                  | L (not offered) | —          | **Do not target**                            | —            |

## Regional and multilingual

The product UI, emails and policies are English only, and AI text is turned off in the EEA, Switzerland and
the UK. Translating the store listing without a translated product would mislead users, so no localization is
recommended now. When the UI is translated, add store listings in that language first (Chrome Web Store
supports per-locale listings via `_locales`).

## Mapping summary (no cannibalization)

| Page / surface         | One primary intent                                          |
| ---------------------- | ----------------------------------------------------------- |
| Store title + summary  | Brand + "website audit / prospect analyzer" + one-click job |
| `/`                    | website audit tool for client prospecting                   |
| `/chrome-extension`    | website audit Chrome extension                              |
| `/features`            | website audit tool for agencies (feature depth)             |
| `/how-it-works`        | how to use a website audit to find clients                  |
| `/solutions` + anchors | find web design / SEO / AI automation clients               |
| `/faq`                 | question queries about the product                          |
| `/blog`                | informational cluster (see CONTENT_STRATEGY.md)             |

## Sources (checked 2026-12-10)

- Chrome Web Store listings: My Web Audit (fmjkhlnfjdeknelfokepacbinhedgbjd), Prospect WP
  (iciplccniikaehcacadefafkmdjdgiea), SEOptimer (bkgpmdgdehhncelfaajelmnbmlefmnim), Prospect AI
  (eijhljddcnalhcfcllphhopjkhnaiefe), SEOReseller Lead Finder (igdefgboaakgcgkiacceikkgoeceabeo).
- Web search result pages for the queries in rows 1, 2, 3, 6, 8, 9.
- Google: "Creating a great listing page" and "Listing requirements" (developer.chrome.com/docs/webstore).
