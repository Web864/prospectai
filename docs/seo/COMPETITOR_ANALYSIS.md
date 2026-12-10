# Competitor analysis (December 2026)

Data checked 2026-12-10 from public Chrome Web Store listings (some through stored copies; the date the
fetcher reported is noted). User counts and ratings are the store's own numbers and change daily. No
competitor copy is reused anywhere in ProspectAI's listing or site.

## Direct and adjacent competitors

| Product (store item)                                                                          | Positioning                                                                                 | Users / rating (store)                                   | Strengths                                                                                       | Weaknesses / gaps ProspectAI can use                                                                 |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **My Web Audit** (fmjkhln…)                                                                   | Sales tool: show prospects what's wrong on their site; "Get more meetings. Win more deals." | ~3,000 users, 5.0 from 5 ratings (stored copy, Oct 2026) | Clear sales framing; covers SEO, Google Business Profile, speed, accessibility, ROI             | Version 4.0.6 last updated Nov 2023 (stale); no evidence-per-finding framing; no AI pitch            |
| **Prospect WP** (iciplcc…)                                                                    | WordPress agencies: health report + lead capture into Prospect WP                           | 26 users, no ratings                                     | Scans from the user's browser (works behind WAFs); WordPress tech detection; AI-branded reports | Requires a paid Prospect WP account; WordPress-centric; heavier permissions model (in-page scanning) |
| **SEOptimer – SEO Audit Tool** (bkgpmdg…)                                                     | One-click SEO audit for marketers                                                           | 679 users, 5.0 from 3 ratings                            | Strong brand, broad SEO + "AI visibility" checks, no account                                    | SEO-only intent; no prospect scoring, pipeline or pitch                                              |
| **Prospect AI** (eijhljd…, prospectai.com)                                                    | Contact/email finder that syncs to CRMs                                                     | ~520 users, 5.0 from 10 ratings                          | Owns the bare "Prospect AI" name and prospectai.com; CRM integrations                           | Different job (contacts, not website audits). **Name collision risk** for ProspectAI                 |
| **SEOReseller Lead Finder**                                                                   | Capture contact data from sites into the SEOReseller dashboard                              | not shown                                                | Bundled with a reseller platform                                                                | Requires a paid SEOReseller subscription                                                             |
| **Insites / Silktide Prospect** (web + extension)                                             | Agency website audits and white-label reports                                               | not checked                                              | Mature, white-label, large check library                                                        | Enterprise pricing; the old Silktide Prospect extension help page now redirects to Insites           |
| SEO checker extensions (SEO Quick Audit, OneClick SEO Audit, Website SEO Checker, SEO Pulse…) | Free on-page SEO checks                                                                     | varies                                                   | Saturate "SEO audit extension"                                                                  | Built for SEO practitioners, not for selling services                                                |

## Where ProspectAI is different (verified in code)

1. **Evidence per finding**: every finding stores the page and observation that triggered it.
2. **Opportunity score from transparent rules** (`packages/scoring`), with AI kept out of scoring.
3. **Selling, not auditing**: findings are grouped by what you could sell, plus services and a next step.
4. **Least-privilege extension**: no content scripts, no `<all_urls>`, one host permission. Competitors that
   scan in-page need broader access. This is a trust point worth stating in the listing.
5. **Pitch draft + PDF + leads pipeline** in one free-to-start product.

## Content and intent gaps

- Nobody owns "website audit for client prospecting" or "opportunity score" content.
- AI automation agencies looking for clients have almost no product pages answering them.
- No competitor explains its extension permissions in plain language; ProspectAI now does on `/chrome-extension`.
- Comparison queries ("My Web Audit alternative", "Insites alternative for freelancers") are served by
  listicles. A fair, factual comparison post can compete (see CONTENT_STRATEGY.md). Competitor names belong in
  such articles only, never in the store title, summary or keywords (store policy).

## Brand risk

prospectai.com publishes a Chrome extension named "Prospect AI" in the same broad sales-prospecting space.
That makes the bare brand hard to rank for and may confuse users. It is not legal advice, but before
investing heavily in the name, the owner may want a trademark check. Keeping the descriptive suffix
("Website Prospect Analyzer" or a variant) in the store title is the practical mitigation.

## Backlink and listing opportunities (ethical)

Product Hunt launch; Indie Hackers and relevant subreddits (as a participant, not spam); G2 and Capterra free
listings; AlternativeTo; SaaS directories that review tools manually; guest posts on agency-growth blogs;
the owner's own GitHub/LinkedIn profiles linking to the site. See GROWTH_ROADMAP.md.
