import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createManifest as createExtensionManifest } from '../../extension/manifest.config';
import { GET as llmsTxt } from '../app/llms.txt/route';
import robots, { aiSearchCrawlers, aiTrainingCrawlers } from '../app/robots';
import { publicPages, chromeWebStoreUrl, chromeExtensionName } from '../lib/site-metadata';
import { PUBLISHED_EXTENSION_IDS } from '../lib/extension-redirect';
import { Breadcrumbs } from './breadcrumbs';
import { ChromeExtensionPage } from './chrome-extension-page';
import { homepageStructuredData } from './structured-data';

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const createManifest = (options: Parameters<typeof createExtensionManifest>[0]) =>
  createExtensionManifest(options) as { name: string; permissions?: string[] };

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

const jsonLd = (container: HTMLElement) =>
  [...container.querySelectorAll('script[type="application/ld+json"]')].map((node) =>
    JSON.parse(node.textContent ?? ''),
  );

describe('Chrome Web Store links', () => {
  it('point at the published item and use the manifest name', () => {
    expect(chromeWebStoreUrl).toContain(PUBLISHED_EXTENSION_IDS[0]);
    const manifest = createManifest({
      apiOrigin: 'https://x.test',
      appUrl: 'https://x.test',
      local: false,
    });
    expect(manifest.name).toBe(chromeExtensionName);
  });
});

describe('robots.txt', () => {
  it('keeps private paths out for every crawler group and allows AI search crawlers', () => {
    const { rules } = robots();
    const groups = Array.isArray(rules) ? rules : [rules];
    for (const group of groups) expect(group.disallow).toContain('/app');
    expect(groups.some((g) => g.userAgent === aiSearchCrawlers)).toBe(true);
  });

  it('opts out of AI training only when asked, without touching AI search', () => {
    vi.stubEnv('ROBOTS_BLOCK_AI_TRAINING', 'true');
    const groups = robots().rules as Array<{
      userAgent: string[];
      allow?: string;
      disallow: unknown;
    }>;
    expect(groups.find((g) => g.userAgent === aiTrainingCrawlers)?.disallow).toBe('/');
    expect(groups.find((g) => g.userAgent === aiSearchCrawlers)?.allow).toBe('/');
  });

  it('blocks everything on Vercel preview deployments', () => {
    vi.stubEnv('VERCEL_ENV', 'preview');
    expect(robots().rules).toEqual([{ userAgent: '*', disallow: '/' }]);
  });
});

describe('llms.txt', () => {
  it('lists every public page and the store listing', async () => {
    const text = await llmsTxt().text();
    expect(text.startsWith('# ProspectAI')).toBe(true);
    expect(text).toContain(chromeWebStoreUrl);
    for (const page of publicPages) expect(text).toContain(`[${page.label}]`);
  });
});

describe('structured data', () => {
  it('describes the site, the web app and the extension with an install URL', () => {
    const graph = homepageStructuredData()['@graph'] as Array<Record<string, unknown>>;
    const types = graph.map((node) => node['@type']);
    expect(types).toEqual(['Organization', 'WebSite', 'WebApplication', 'SoftwareApplication']);
    expect(graph[3]?.installUrl).toBe(chromeWebStoreUrl);
    // No ratings are claimed: the store has no verified rating to cite yet.
    expect(JSON.stringify(graph)).not.toContain('aggregateRating');
  });

  it('renders a visible breadcrumb trail that matches its schema', () => {
    const { container } = render(
      <Breadcrumbs
        parents={[{ name: 'Blog', path: '/blog' }]}
        current={{ name: 'A post', path: '/blog/a-post' }}
      />,
    );
    const trail = within(screen.getByRole('navigation', { name: 'Breadcrumb' }));
    expect(trail.getByText('A post').getAttribute('aria-current')).toBe('page');
    const [schema] = jsonLd(container);
    expect(schema.itemListElement.map((item: { name: string }) => item.name)).toEqual([
      'ProspectAI',
      'Blog',
      'A post',
    ]);
  });
});

describe('/chrome-extension page', () => {
  it('has one H1, an install link and a permission row for each manifest permission', () => {
    const { container } = render(<ChromeExtensionPage />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    const install = screen.getAllByRole('link', { name: /Add to Chrome/ });
    for (const link of install) expect(link.getAttribute('href')).toBe(chromeWebStoreUrl);
    const manifest = createManifest({
      apiOrigin: 'https://x.test',
      appUrl: 'https://x.test',
      local: false,
    });
    for (const permission of manifest.permissions ?? [])
      expect(screen.getByText(permission, { selector: 'code' })).toBeTruthy();
    const types = jsonLd(container)
      .flat()
      .map((node) => node['@type']);
    expect(types).toEqual(['SoftwareApplication', 'FAQPage']);
  });
});
