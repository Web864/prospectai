# Content strategy and 90-day editorial calendar

## Principles

- **Human-reviewed only.** Posts are written as drafts in `/admin` (the existing CMS: `SitePage` BLOG_POST
  and LANDING_PAGE) and published by a person after checking every claim against the product. No automatic
  publishing and no mass-generated pages. AI may draft outlines; a human verifies facts and adds real examples.
- **One primary keyword per URL** (map in KEYWORD*RESEARCH.md) to avoid cannibalization. Blog posts link
  \_up* to the matching `/solutions` anchor or `/chrome-extension`, and those pages stay the ranking target for
  commercial terms.
- **Use real product evidence.** Screenshots from real analyses of businesses that agreed, or of your own
  site; never invented case studies, numbers or testimonials.
- Every post ends with one relevant CTA: "Add to Chrome" (`/chrome-extension`) for workflow posts, "Start free"
  (`/signup`) for planning posts.

## Architecture (topic clusters)

| Pillar (indexable page)                                                                 | Cluster posts (`/blog/...`)                                                                                    |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `/chrome-extension` — website audit Chrome extension                                    | How to audit a prospect's website in 60 seconds; Is a website audit extension safe? What permissions mean      |
| `/solutions#web-designers` → future `/solutions/find-web-design-clients`                | 7 website problems that mean a business needs a redesign; Cold email for web designers using audit findings    |
| `/solutions#seo-agencies` → future `/solutions/get-seo-clients`                         | The 3 on-page SEO gaps small businesses miss most; Writing an SEO audit email that gets replies                |
| `/solutions#ai-automation-consultants` → future `/solutions/find-ai-automation-clients` | Finding automation opportunities from a website's contact path; Pitching chat/booking automation with evidence |
| `/how-it-works` + methodology page (new)                                                | How the opportunity score works (the actual rules)                                                             |
| `/faq`                                                                                  | Answers feed from posts; keep FAQ short                                                                        |
| Comparisons (careful, factual)                                                          | ProspectAI vs My Web Audit; ProspectAI vs SEO checker extensions (what each is for)                            |

## Article template (SEO, AEO, GEO)

1. Title with the primary keyword, under 60 characters; meta description under 155 that answers the query.
2. First paragraph: a 40-60 word direct answer.
3. H2 per sub-question (phrased as people ask it), steps as ordered lists, a table where comparing.
4. One real example (screenshot + what you'd say to the prospect).
5. Internal links: one pillar link, one related post, `/chrome-extension` or `/signup` CTA.
6. Author name (the CMS supports it), updated date, sources for any external fact.

## 90-day calendar (from the week of 2026-12-14)

Cadence: one post every week plus two landing pages; adjust after Search Console shows impressions.

| Week | Type           | Working title                                                                    | Primary keyword                                 | Links to                             |
| ---- | -------------- | -------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------ |
| 1    | Setup          | Connect DB in production so `/blog` and `/admin` work; publish methodology page  | —                                               | —                                    |
| 1    | Pillar support | How ProspectAI's opportunity score works (the rules, with examples)              | opportunity score website                       | /how-it-works                        |
| 2    | How-to         | How to audit a prospect's website in 60 seconds (with the Chrome extension)      | how to audit a website for prospecting          | /chrome-extension                    |
| 3    | Landing page   | /solutions/find-web-design-clients                                               | how to find web design clients                  | /solutions#web-designers             |
| 4    | Problem        | 7 website problems that mean a business needs a redesign                         | signs a website needs a redesign                | landing wk 3                         |
| 5    | How-to         | The website audit cold email: a template built from real findings                | website audit cold email                        | /resources                           |
| 6    | Landing page   | /solutions/get-seo-clients                                                       | how to get SEO clients                          | /solutions#seo-agencies              |
| 7    | Problem        | Missing meta descriptions and H1s: how to explain them to a business owner       | explain SEO issues to clients                   | landing wk 6                         |
| 8    | Trust          | Is a website audit Chrome extension safe? Reading permissions                    | chrome extension permissions explained          | /chrome-extension                    |
| 9    | Landing page   | /solutions/find-ai-automation-clients                                            | find clients for AI automation agency           | /solutions#ai-automation-consultants |
| 10   | Problem        | When a contact form is the automation opportunity                                | automation opportunities small business website | landing wk 9                         |
| 11   | Comparison     | ProspectAI vs SEO checker extensions: which do you need?                         | website audit vs SEO checker                    | /chrome-extension                    |
| 12   | Comparison     | My Web Audit alternative for freelancers (factual, dated)                        | my web audit alternative                        | /features                            |
| 13   | Review         | Refresh: update weeks 1-6 with Search Console queries; prune or merge thin posts | —                                               | —                                    |

## Automation with human review

The CMS already gives the workflow: drafts are private until an allowlisted admin publishes them; the sitemap
picks up published pages within 60 s. Recommended process: (1) brief from this calendar, (2) draft, (3) fact
check against `lib/product-facts.ts` and the live product, (4) publish, (5) request indexing in Search Console.
No scheduled auto-publish was added, on purpose.
