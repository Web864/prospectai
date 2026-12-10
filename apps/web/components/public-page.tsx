import type { ReactNode } from 'react';
import { publicPages } from '../lib/site-metadata';
import { Breadcrumbs } from './breadcrumbs';
import { SiteShell } from './site-shell';

/** Shell for an independent, statically rendered public page with its visible breadcrumb trail. */
export function PublicPage({ path, children }: { path: string; children: ReactNode }) {
  const page = publicPages.find((entry) => entry.path === path);
  return (
    <SiteShell activePath={path}>
      {page && page.path !== '/' && (
        <div className="breadcrumbs-bar">
          <Breadcrumbs current={{ name: page.label, path: page.path }} />
        </div>
      )}
      {children}
    </SiteShell>
  );
}
