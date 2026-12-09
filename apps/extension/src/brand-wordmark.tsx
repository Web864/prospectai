import { wordmark } from './brand-wordmark.generated';

const [x0, y0, x1, y1] = wordmark.bounds;

/**
 * The "ProspectAI" wordmark as outlined Manrope ExtraBold, identical to the logo files in
 * brand/source. The popup cannot rely on a font file (the extension ships none), so the
 * letters are drawn as paths; the body follows currentColor and "AI" uses --brand-signal.
 * Height 1em of the cap height = wordmark.capHeight units, so size it with CSS `height`.
 */
export function BrandWordmark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`}
      role="img"
      aria-label="ProspectAI"
      focusable="false"
    >
      <path d={wordmark.prospect} fill="currentColor" />
      <path d={wordmark.ai} fill="var(--brand-signal, #079681)" />
    </svg>
  );
}
