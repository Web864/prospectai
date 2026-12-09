import { ImageResponse } from 'next/og';
import { wordmark } from '../lib/brand-wordmark.generated';

export const alt = 'ProspectAI: website audit tool for client prospecting';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Default social card for every public page. Text only, so it never misrepresents the product. */
export default function OpenGraphImage() {
  const findings = [
    ['Conversion', 'No clear conversion action detected'],
    ['Mobile', 'Mobile viewport configuration is missing'],
    ['SEO', 'Meta description is missing'],
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          padding: 72,
          background: 'linear-gradient(135deg, #0d1b2a 0%, #0b2a2a 60%, #1d1a3f 100%)',
          color: '#eef6f7',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', width: 620 }}>
          <BrandLockup />
          <div
            style={{
              display: 'flex',
              marginTop: 56,
              fontSize: 60,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: -1.5,
            }}
          >
            Turn any business website into a reason to reach out.
          </div>
          <div style={{ display: 'flex', marginTop: 28, fontSize: 26, color: '#9fb3bb' }}>
            Website audits, opportunity scores and pitch drafts for agencies and freelancers.
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            marginLeft: 'auto',
            width: 380,
            alignSelf: 'center',
            gap: 14,
          }}
        >
          {findings.map(([category, title]) => (
            <div
              key={title}
              style={{
                display: 'flex',
                flexDirection: 'column',
                padding: '18px 20px',
                borderRadius: 16,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.14)',
                borderLeft: '5px solid #2fd1ae',
              }}
            >
              <span style={{ fontSize: 16, color: '#2fd1ae', fontWeight: 700 }}>{category}</span>
              <span style={{ fontSize: 22, marginTop: 4 }}>{title}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}

/**
 * Brand lockup for the dark card: symbol and outlined Manrope wordmark (the same paths as
 * brand/source/prospectai-lockup-reverse.svg). Drawn as paths because the card renders without
 * the site fonts, so live text would not match the brand wordmark.
 */
function BrandLockup() {
  const symbol = 48; // artwork box, 6..42 in master units
  const scale = symbol / 1.4 / wordmark.capHeight;
  const capHeight = wordmark.capHeight * scale;
  const baseline = (symbol - capHeight) / 2 + capHeight;
  const textX = symbol + symbol / 3 - wordmark.bounds[0] * scale;
  const width = Math.ceil(textX + wordmark.bounds[2] * scale);
  const k = symbol / 36;
  return (
    <svg width={width} height={symbol + 14} viewBox={`0 0 ${width} ${symbol + 14}`}>
      <g transform={`scale(${k}) translate(-6 -6)`}>
        <rect x="6" y="6" width="12" height="36" rx="3" fill="#ffffff" />
        <path d="M24 6a18 18 0 0 1 18 18H24z" fill="#ffffff" />
        <circle cx="36" cy="36" r="6" fill="#27c5aa" />
      </g>
      <g transform={`translate(${textX} ${baseline}) scale(${scale})`}>
        <path d={wordmark.prospect} fill="#eef6f7" />
        <path d={wordmark.ai} fill="#27c5aa" />
      </g>
    </svg>
  );
}
