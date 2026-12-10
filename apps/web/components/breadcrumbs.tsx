import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { siteName } from '../lib/site-metadata';
import { StructuredData, breadcrumbStructuredData, type Crumb } from './structured-data';
import './breadcrumbs.css';

/**
 * Visible breadcrumb trail plus its BreadcrumbList schema, rendered from the same data so the
 * markup Google reads always matches what visitors see.
 */
export function Breadcrumbs({
  current,
  parents = [],
  className,
}: {
  current: Crumb;
  parents?: readonly Crumb[];
  className?: string;
}) {
  const trail: Crumb[] = [{ name: siteName, path: '/' }, ...parents];
  return (
    <>
      <StructuredData data={breadcrumbStructuredData(current.name, current.path, parents)} />
      <nav
        className={className ? `breadcrumbs ${className}` : 'breadcrumbs'}
        aria-label="Breadcrumb"
      >
        <ol>
          {trail.map((crumb) => (
            <li key={crumb.path}>
              <Link href={crumb.path}>{crumb.name}</Link>
              <ChevronRight size={14} aria-hidden="true" />
            </li>
          ))}
          <li>
            <span aria-current="page">{current.name}</span>
          </li>
        </ol>
      </nav>
    </>
  );
}
