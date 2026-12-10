import { analysisCategories } from '../lib/product-facts';
import {
  absoluteUrl,
  chromeExtensionName,
  chromeWebStoreUrl,
  siteAlternateNames,
  siteDescription,
  siteName,
} from '../lib/site-metadata';

type JsonLd = Record<string, unknown>;

/** Renders schema.org JSON-LD. `<` is escaped so page content can never close the script tag. */
export function StructuredData({ data }: { data: JsonLd | JsonLd[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}

/** Features named in schema.org featureList. Only capabilities the product ships. */
const productFeatures = [
  ...analysisCategories.map((category) => `${category.name} checks`),
  'Opportunity score from transparent rules',
  'Evidence for every finding',
  'AI-assisted pitch drafts you review before sending',
  'PDF website audit report',
  'Leads pipeline',
  'Chrome extension',
];

const organizationId = () => absoluteUrl('/#organization');
const extensionId = () => absoluteUrl('/chrome-extension#software');

export function homepageStructuredData(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': organizationId(),
        name: siteName,
        alternateName: siteAlternateNames[0],
        url: absoluteUrl('/'),
        logo: absoluteUrl('/brand/prospectai-logo-512.png'),
        // Official profiles only. The store listing is the one public profile that exists today.
        sameAs: [chromeWebStoreUrl],
      },
      {
        '@type': 'WebSite',
        '@id': absoluteUrl('/#website'),
        name: siteName,
        alternateName: siteAlternateNames,
        url: absoluteUrl('/'),
        description: siteDescription,
        inLanguage: 'en',
        publisher: { '@id': organizationId() },
      },
      {
        '@type': 'WebApplication',
        '@id': absoluteUrl('/#software'),
        name: siteName,
        url: absoluteUrl('/'),
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any (web browser)',
        description: siteDescription,
        featureList: productFeatures,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', description: 'Free plan' },
        publisher: { '@id': organizationId() },
      },
      chromeExtensionSchema(),
    ],
  };
}

/** The Chrome extension as its own software entity, linked to the store listing. */
export function chromeExtensionSchema(): JsonLd {
  return {
    '@type': 'SoftwareApplication',
    '@id': extensionId(),
    name: chromeExtensionName,
    alternateName: 'ProspectAI Chrome extension',
    url: absoluteUrl('/chrome-extension'),
    installUrl: chromeWebStoreUrl,
    applicationCategory: 'BrowserApplication',
    applicationSubCategory: 'Website audit and sales prospecting',
    operatingSystem: 'Google Chrome 120 or later (Windows, macOS, Linux, ChromeOS)',
    description:
      'Analyzes the business website in the current Chrome tab when you click Analyze: SEO, mobile, accessibility, conversion and trust findings with evidence, an opportunity score and services you could pitch.',
    featureList: productFeatures,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      description: 'Free to install. Guest analyses without an account, and a free plan.',
    },
    publisher: { '@id': organizationId() },
  };
}

export interface Crumb {
  name: string;
  path: string;
}

/** BreadcrumbList for a trail that starts at the homepage. Pass the intermediate levels as `parents`. */
export function breadcrumbStructuredData(
  name: string,
  path: string,
  parents: readonly Crumb[] = [],
): JsonLd {
  const trail: Crumb[] = [{ name: siteName, path: '/' }, ...parents, { name, path }];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function faqStructuredData(questions: ReadonlyArray<readonly [string, string]>): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
}

export function articleStructuredData(input: {
  title: string;
  description: string;
  path: string;
  publishedAt: Date | null;
  updatedAt: Date;
  authorName: string | null;
  tags: string[];
}): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: input.title,
    description: input.description,
    url: absoluteUrl(input.path),
    mainEntityOfPage: absoluteUrl(input.path),
    ...(input.publishedAt ? { datePublished: input.publishedAt.toISOString() } : {}),
    dateModified: input.updatedAt.toISOString(),
    author: input.authorName
      ? { '@type': 'Person', name: input.authorName }
      : { '@type': 'Organization', name: siteName },
    publisher: {
      '@type': 'Organization',
      name: siteName,
      logo: { '@type': 'ImageObject', url: absoluteUrl('/brand/prospectai-logo-512.png') },
    },
    keywords: input.tags.join(', '),
  };
}
