import type { Metadata } from 'next';

export const siteName = 'ProspectAI';
export const siteTagline = 'Website audit tool for client prospecting';
/** Other names people use for the product. Feeds WebSite.alternateName for Google's site-name system. */
export const siteAlternateNames = ['Prospect AI', 'ProspectAI Website Prospect Analyzer'];

/** The published Chrome Web Store item (see lib/extension-redirect.ts PUBLISHED_EXTENSION_IDS). */
export const chromeExtensionId = 'ocdpdgelbcofmnocndlnjmdakokpanpd';
export const chromeExtensionName = 'ProspectAI – Website Prospect Analyzer';
export const chromeWebStoreUrl = `https://chromewebstore.google.com/detail/${chromeExtensionId}`;
export const siteDescription =
  'Audit any business website for SEO, mobile, accessibility, conversion and trust issues, score the sales opportunity and draft an evidence-based pitch. Start free.';

/** Canonical origin. Set NEXT_PUBLIC_APP_URL to the production domain (https, no trailing slash). */
export function siteUrl(): URL {
  try {
    return new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000');
  } catch {
    return new URL('http://localhost:3000');
  }
}

export const absoluteUrl = (path: string) => new URL(path, siteUrl()).toString();

export interface PublicPage {
  path: string;
  /** Short name for breadcrumbs (visible trail and BreadcrumbList schema). */
  label: string;
  title: string;
  description: string;
  changeFrequency: 'weekly' | 'monthly' | 'yearly';
  priority: number;
}

/** Every indexable public page. Sitemap, canonical URLs and navigation derive from this list. */
export const publicPages: PublicPage[] = [
  {
    path: '/',
    label: 'Home',
    title: `${siteName}: ${siteTagline}`,
    description: siteDescription,
    changeFrequency: 'weekly',
    priority: 1,
  },
  {
    path: '/how-it-works',
    label: 'How it works',
    title: 'How it works: from website audit to client outreach',
    description:
      'Follow one website audit step by step: a secure crawl, rule-based findings with evidence, a transparent opportunity score and a pitch draft you review.',
    changeFrequency: 'monthly',
    priority: 0.9,
  },
  {
    path: '/features',
    label: 'Features',
    title: 'Website audit tool for agencies and freelancers',
    description:
      'SEO, mobile, accessibility, conversion and trust checks with evidence, opportunity scores, pitch drafts, PDF audit reports, a leads pipeline and a Chrome extension.',
    changeFrequency: 'monthly',
    priority: 0.9,
  },
  {
    path: '/chrome-extension',
    label: 'Chrome extension',
    title: 'Website audit Chrome extension for client prospecting',
    description:
      'Audit the business website in your current tab with one click: SEO, mobile, accessibility, conversion and trust findings, an opportunity score and a pitch. Free to try.',
    changeFrequency: 'monthly',
    priority: 0.9,
  },
  {
    path: '/solutions',
    label: 'Solutions',
    title: 'Lead generation for web design, SEO and AI agencies',
    description:
      'How web designers, SEO agencies, AI automation consultants and sales teams use website audits to find clients and write outreach with real evidence.',
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  {
    path: '/pricing',
    label: 'Pricing',
    title: 'Pricing: free website audits, plans for agencies',
    description:
      'Compare the Free, Pro and Agency plans by monthly website analyses. Start auditing prospect websites without a credit card and upgrade from your workspace.',
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  {
    path: '/faq',
    label: 'FAQ',
    title: 'ProspectAI FAQ: analysis, scoring, data and plans',
    description:
      'Plain answers about what ProspectAI analyzes, how opportunity scores work, how AI is used, what data is stored and what each plan includes.',
    changeFrequency: 'monthly',
    priority: 0.7,
  },
  {
    path: '/resources',
    label: 'Resources',
    title: 'Resources: website audit prospecting and outreach',
    description:
      'Practical guidance on turning website findings into credible outreach: which signals matter, how to read an opportunity score and how to validate a finding before you pitch.',
    changeFrequency: 'monthly',
    priority: 0.6,
  },
  {
    path: '/blog',
    label: 'Blog',
    title: 'Blog: opinions on AI, agents and Claude for client work',
    description:
      'Field notes on using AI to win and serve clients: practical opinions on Claude, AI agents, automation and prospecting for agencies, consultants and freelancers.',
    changeFrequency: 'weekly',
    priority: 0.7,
  },
  {
    path: '/contact',
    label: 'Contact',
    title: 'Contact us',
    description:
      'Reach the ProspectAI team for product questions, support, billing and privacy requests.',
    changeFrequency: 'yearly',
    priority: 0.4,
  },
  {
    path: '/privacy',
    label: 'Privacy policy',
    title: 'Privacy policy',
    description: 'How ProspectAI collects, uses, stores and deletes account and analysis data.',
    changeFrequency: 'yearly',
    priority: 0.3,
  },
  {
    path: '/terms',
    label: 'Terms of service',
    title: 'Terms of service',
    description: 'The terms that govern use of the ProspectAI website, application and extension.',
    changeFrequency: 'yearly',
    priority: 0.3,
  },
];

/** Generated by app/opengraph-image.tsx. Listed explicitly because a page's own openGraph object replaces the root one. */
export const socialImage = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: `${siteName}: ${siteTagline}`,
};

export function publicPageMetadata(path: string): Metadata | null {
  const page = publicPages.find((entry) => entry.path === path);
  if (!page) return null;
  return {
    title: path === '/' ? { absolute: page.title } : page.title,
    description: page.description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName,
      url: path,
      title: page.title,
      description: page.description,
      images: [socialImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: page.title,
      description: page.description,
      images: [socialImage.url],
    },
  };
}

export const privateMetadata = (title: string): Metadata => ({
  title,
  robots: { index: false, follow: false },
});
