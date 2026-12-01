import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Homepage } from './homepage';
import { SiteShell } from './site-shell';
import { SolutionsPage } from './solutions-page';
import { analysisCategories, audiences } from '../lib/product-facts';

afterEach(cleanup);

describe('ProspectAI homepage', () => {
  it('leads with the website-audit value proposition and a primary action', () => {
    render(<Homepage />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Turn any business website into a reason to reach out\./,
      }),
    ).toBeTruthy();
    const primary = screen.getByRole('link', { name: /Analyze a website free/ });
    expect(primary.getAttribute('href')).toBe('/signup');
    expect(screen.getByRole('link', { name: 'See how it works' }).getAttribute('href')).toBe(
      '/how-it-works',
    );
    for (const category of analysisCategories)
      expect(screen.getAllByText(category.name).length).toBeGreaterThan(0);
  });

  it('labels the hero demo as an example and lets visitors pause it', () => {
    const { container } = render(<Homepage />);
    expect(screen.getByText(/Illustrative example of a ProspectAI analysis/)).toBeTruthy();
    const toggle = screen.getByRole('button', { name: 'Pause animation' });
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(toggle);
    expect(screen.getByRole('button', { name: 'Play animation' })).toBeTruthy();
    expect(container.querySelector('.ph-demo')?.classList.contains('is-paused')).toBe(true);
  });

  it('provides conversion actions and independent page navigation', () => {
    render(
      <SiteShell>
        <Homepage />
      </SiteShell>,
    );

    expect(
      screen.getAllByRole('link', { name: /Start free|Get started|Analyze a website free/ }).length,
    ).toBeGreaterThanOrEqual(3);
    expect(screen.getByLabelText('Open navigation menu')).toBeTruthy();
    const main = screen.getByRole('navigation', { name: 'Main navigation' });
    const hrefs = within(main)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'));
    expect(hrefs).toEqual([
      '/features',
      '/how-it-works',
      '/solutions',
      '/pricing',
      '/blog',
      '/faq',
    ]);
    expect(hrefs.every((href) => !href?.includes('#'))).toBe(true);
    expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toBeTruthy();
    expect(screen.getByRole('contentinfo')).toBeTruthy();
    const resources = screen.getByRole('navigation', { name: 'Resource links' });
    expect(within(resources).getByRole('link', { name: 'Guides' }).getAttribute('href')).toBe(
      '/resources',
    );
    expect(screen.getByRole('navigation', { name: 'Product links' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Company links' })).toBeTruthy();
  });
});

describe('Solutions page', () => {
  it('gives every audience an anchored section and lists published guides', () => {
    render(
      <SolutionsPage
        guides={[
          { slug: 'find-web-design-clients', title: 'Find web design clients', excerpt: null },
        ]}
      />,
    );
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/Lead generation/);
    const jump = screen.getByRole('navigation', { name: 'Jump to a solution' });
    expect(
      within(jump)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ).toEqual(audiences.map((audience) => `#${audience.id}`));
    for (const audience of audiences)
      expect(screen.getByRole('heading', { level: 2, name: audience.name })).toBeTruthy();
    expect(screen.getByRole('link', { name: /Find web design clients/ }).getAttribute('href')).toBe(
      '/solutions/find-web-design-clients',
    );
  });
});
