import type { CSSProperties } from 'react';

/**
 * The ProspectAI symbol ("Signal P"), drawn inline so it follows the theme:
 * the stem and sweep use currentColor (the surrounding text color) and the
 * signal dot uses --pa-brand-signal. Geometry mirrors brand/brand.mjs and is
 * checked by brand-mark.test.tsx.
 *
 * Default size is 1em, so beside the wordmark the symbol is 1.4x the cap height
 * of Manrope (the lockup ratio in brand/brand.mjs) at every breakpoint.
 */
export function BrandMark({
  size = '1em',
  className,
  title,
}: {
  size?: number | string;
  className?: string;
  title?: string;
}) {
  const style: CSSProperties = { width: size, height: size, flex: '0 0 auto' };
  return (
    <svg
      className={['pa-brand-mark', className].filter(Boolean).join(' ')}
      viewBox="6 6 36 36"
      style={style}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <rect x="6" y="6" width="12" height="36" rx="3" fill="currentColor" />
      <path d="M24 6a18 18 0 0 1 18 18H24z" fill="currentColor" />
      <circle cx="36" cy="36" r="6" fill="var(--pa-brand-signal, #079681)" />
    </svg>
  );
}
