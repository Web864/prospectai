import type { MetadataRoute } from 'next';
import { absoluteUrl } from '../lib/site-metadata';

/** Private, transactional and API surfaces. Every group repeats them: a named group replaces `*`. */
const privatePaths = ['/app', '/admin', '/api/', '/onboarding', '/extension/'];

/**
 * AI search and answer engines that fetch pages to cite them in answers. Allowing them is how
 * ProspectAI can appear in ChatGPT search, Perplexity, Copilot and similar products.
 */
export const aiSearchCrawlers = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'Perplexity-User',
  'Claude-SearchBot',
  'Claude-User',
  'DuckAssistBot',
];

/**
 * Crawlers that collect text to train AI models. Allowed by default because the public pages are
 * marketing content the owner wants AI assistants to know about. Set
 * ROBOTS_BLOCK_AI_TRAINING=true to opt out of training without affecting search or AI answers.
 * Google-Extended only controls Gemini training and grounding; it never affects Google Search.
 */
export const aiTrainingCrawlers = [
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'meta-externalagent',
];

export default function robots(): MetadataRoute.Robots {
  // Vercel preview deployments duplicate production content: keep them out of every index.
  if (process.env.VERCEL_ENV === 'preview') {
    return { rules: [{ userAgent: '*', disallow: '/' }] };
  }
  const blockTraining = process.env.ROBOTS_BLOCK_AI_TRAINING === 'true';
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: privatePaths },
      { userAgent: aiSearchCrawlers, allow: '/', disallow: privatePaths },
      blockTraining
        ? { userAgent: aiTrainingCrawlers, disallow: '/' }
        : { userAgent: aiTrainingCrawlers, allow: '/', disallow: privatePaths },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
