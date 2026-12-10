# Answer engine (AEO) and generative engine (GEO) strategy

No technique guarantees a citation in Google AI Overviews, ChatGPT, Gemini, Perplexity or Copilot. These
systems mostly retrieve from ordinary search indexes (Google, Bing) and from pages their own crawlers can
fetch, then quote pages that answer the question clearly and consistently with other sources. So the
strategy is: be crawlable, be the clearest factual source about ProspectAI, and be consistent everywhere.

## Implemented

| Item                                                                                                                                                   | Where                                           | Why                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Direct-answer FAQ (first sentence answers the question)                                                                                                | `/faq` (8 questions), `/chrome-extension` (7)   | Featured snippets and AI answers quote short, self-contained answers                                                                                                                                                           |
| FAQPage JSON-LD matching the visible text                                                                                                              | `/faq`, `/chrome-extension`                     | Machine-readable Q&A. Google only shows FAQ rich results for some sites now, but the markup still describes the page                                                                                                           |
| Step-by-step how-to as an ordered list                                                                                                                 | `/chrome-extension#how-to-use`, `/how-it-works` | "How do I…" queries                                                                                                                                                                                                            |
| Comparison-style table of checks and of permissions                                                                                                    | `/chrome-extension`                             | Tables are easy to extract and quote                                                                                                                                                                                           |
| Entity data: Organization (`sameAs` store URL, `alternateName`), WebSite, WebApplication, SoftwareApplication (`installUrl`)                           | `/`, `/chrome-extension`                        | Lets engines connect the site, the brand and the store item as one entity, separate from prospectai.com                                                                                                                        |
| `robots.txt` groups for AI search crawlers (OAI-SearchBot, ChatGPT-User, PerplexityBot, Perplexity-User, Claude-SearchBot, Claude-User, DuckAssistBot) | `app/robots.ts`                                 | Allowed explicitly, private paths still blocked                                                                                                                                                                                |
| AI training crawlers (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot, meta-externalagent) allowed by default, switchable                 | `ROBOTS_BLOCK_AI_TRAINING=true`                 | The owner decides data use. Blocking training does not affect Google Search or AI search citation                                                                                                                              |
| `/llms.txt` generated from the same facts as the pages                                                                                                 | `app/llms.txt/route.ts`                         | Cheap to maintain. Evidence it helps is weak: Ahrefs (May 2026, 137k domains) found 97% of llms.txt files got no requests, and AI retrieval bots rarely fetch them. Treat it as a convenience for agents, not a ranking factor |
| Explicit "what it does not do" facts                                                                                                                   | `/llms.txt`, FAQ                                | Reduces wrong answers (e.g. confusing ProspectAI with the contact-finder "Prospect AI")                                                                                                                                        |

## Crawler-access decision for the owner

Default chosen: **allow AI search and AI training crawlers** on public marketing pages, because the goal is
maximum discoverability and those pages contain no user data. Private paths are blocked for every crawler.
If you prefer not to contribute to model training, set `ROBOTS_BLOCK_AI_TRAINING=true` in Vercel
(Production) and redeploy. Note `Google-Extended` only controls Gemini training/grounding; it never affects
Google Search ranking or AI Overviews eligibility (those use Googlebot).

## Consistent brand facts (use the same wording everywhere)

- Name: **ProspectAI** (one word, capital P, A, I). Store item: "ProspectAI – Website Prospect Analyzer".
- One-line definition: "ProspectAI is a website audit tool for client prospecting."
- What it does: audits a business website for SEO, mobile, accessibility, conversion, trust, content and
  technical issues, records evidence for each finding, scores the opportunity with transparent rules and
  suggests services to pitch; AI drafts pitches.
- Who for: freelancers, web design and SEO agencies, AI automation consultants, small sales teams.
- Price: free to start; Free, Pro, Agency plans.

Use exactly this on: the store listing, Product Hunt, G2/Capterra/AlternativeTo, LinkedIn page, GitHub
profile, any directory. Inconsistent descriptions are the main reason AI answers mix up similarly named
products.

## Next content for answer engines (see CONTENT_STRATEGY.md)

Original, checkable content gets cited: a published methodology page for the opportunity score (the rules
already exist in `packages/scoring`), anonymised aggregate findings from real analyses once there is enough
volume and consent under the privacy policy, and how-to guides with screenshots of the real product.

## Measuring

AI referrals are only partly measurable: in GA4, create a channel group for referrers `chatgpt.com`,
`perplexity.ai`, `copilot.microsoft.com`, `gemini.google.com`, `claude.ai`. Google AI Overviews and AI Mode
clicks are reported inside Search Console's Web search type, not separately. Manual monthly spot checks of
fixed prompts are in SEO_MONITORING.md.
