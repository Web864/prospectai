import { ImageResponse } from 'next/og';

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
          <div style={{ display: 'flex', alignItems: 'center', fontSize: 34, fontWeight: 800 }}>
            {/* Brand symbol (brand/brand.mjs), reverse colors for the dark card. */}
            <svg width="44" height="44" viewBox="6 6 36 36" style={{ marginRight: 16 }}>
              <rect x="6" y="6" width="12" height="36" rx="3" fill="#ffffff" />
              <path d="M24 6a18 18 0 0 1 18 18H24z" fill="#ffffff" />
              <circle cx="36" cy="36" r="6" fill="#27c5aa" />
            </svg>
            Prospect<span style={{ color: '#2fd1ae' }}>AI</span>
          </div>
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
