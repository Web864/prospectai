/**
 * The ProspectAI symbol ("Signal P"), drawn inline so it follows the popup theme.
 * Geometry mirrors brand/brand.mjs (checked by brand-mark.test.tsx); the body uses
 * currentColor and the signal dot uses --brand-signal.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="6 6 36 36"
      aria-hidden="true"
      focusable="false"
      data-brand-mark=""
    >
      <rect x="6" y="6" width="12" height="36" rx="3" fill="currentColor" />
      <path d="M24 6a18 18 0 0 1 18 18H24z" fill="currentColor" />
      <circle cx="36" cy="36" r="6" fill="var(--brand-signal, #079681)" />
    </svg>
  );
}
