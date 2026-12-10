# 90-day SEO and growth roadmap

Rankings are decided by Google, Bing and the Chrome Web Store; no step here guarantees a position. Goals are
written as things that can be checked.

## Done in this change (week 0)

`/chrome-extension` page, store links across the site, visible breadcrumbs, richer entity JSON-LD, AI crawler
policy, `/llms.txt`, web manifest, verification hooks, direct-answer FAQ, store summary v0.1.2, store
description draft, and the reports in this folder.

## Days 1–14: foundations (owner access needed)

| Task                                                                                                 | Owner | Check                                                |
| ---------------------------------------------------------------------------------------------------- | ----- | ---------------------------------------------------- |
| Merge the PR, deploy                                                                                 | Owner | `/chrome-extension`, `/llms.txt`, `/robots.txt` live |
| Set `NEXT_PUBLIC_APP_URL` identically on both Vercel projects; decide whether to retire `prospectai` | Owner | Canonical tags on both hosts point to one origin     |
| Decide on a custom domain (cost)                                                                     | Owner | Domain resolves; `vercel.app` redirects              |
| Search Console + Bing verification, sitemap submitted                                                | Owner | Sitemap "Success", pages indexed                     |
| Upload extension 0.1.2 + new description; add the UTM'd website link                                 | Owner | Store shows new summary                              |
| Connect the production database so the blog and CMS work                                             | Owner | `/blog` lists posts                                  |
| Decide analytics option (consent)                                                                    | Owner | Add to Chrome clicks counted                         |

## Days 15–45: content and listing assets

- Publish weeks 1–6 of CONTENT_STRATEGY.md (methodology, how-to, two landing pages).
- Add 3 real screenshots and a 30–60 s video to the store listing.
- Launch listings with consistent brand facts (AEO_GEO_STRATEGY.md): Product Hunt, AlternativeTo, G2, Capterra,
  SaaSHub, Indie Hackers product page. Ask early real users for honest reviews, with no incentives.
- Performance: split public vs workspace CSS (PERFORMANCE_REPORT.md) and re-measure mobile LCP.

## Days 46–90: compounding

- Weeks 7–13 of the calendar; refresh week-1 posts with Search Console query data.
- Helpful participation (not link drops) in r/web_design, r/SEO, r/freelance, r/agency, Indie Hackers,
  relevant Slack/Discord communities: answer "how do I find clients" questions with method first.
- Guest articles on agency-growth or freelancing blogs that accept contributed how-tos.
- Product: consider the onboarding page on install and an uninstall survey (CHROME_STORE_OPTIMIZATION.md).
- Decide on the store title test (option B) once there are 4+ weeks of store impression data as a baseline.

## Checkable 90-day goals

| Goal                                                                                       | Measured in                     |
| ------------------------------------------------------------------------------------------ | ------------------------------- |
| All public pages indexed, 0 indexing errors                                                | Search Console → Pages          |
| `/chrome-extension` receives impressions for "website audit chrome extension"-type queries | Search Console → Performance    |
| Brand query "ProspectAI website audit" shows the site in the top 3                         | Search Console average position |
| Store install conversion tracked weekly with a baseline                                    | Store dashboard                 |
| ≥ 12 published, human-reviewed posts/landing pages                                         | `/blog`, `/solutions`           |
| Mobile Lighthouse Performance ≥ 95 after the CSS split                                     | PERFORMANCE_REPORT.md method    |

## Not doing (policy or ethics)

Buying links, link farms, fake or incentivized reviews, install campaigns, keyword-stuffed listings,
competitor trademarks in the store title, auto-published AI content, scraping search results.
