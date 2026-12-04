import { describe, expect, it } from 'vitest';
import { analysisBusinessName, inferBusinessName } from './business-name';

describe('inferBusinessName', () => {
  it('uses the brand segment repeated across page titles', () => {
    expect(
      inferBusinessName(
        [
          'The Bakery – Tartine Bakery',
          'About Us – Tartine Bakery',
          'Our Story – Tartine Bakery',
          'Join The Team – Tartine Bakery',
        ],
        'tartinebakery.com',
      ),
    ).toBe('Tartine Bakery');
  });

  it('accepts a single title segment that matches the domain', () => {
    expect(inferBusinessName(['The Bakery – Tartine Bakery'], 'tartinebakery.com')).toBe(
      'Tartine Bakery',
    );
    expect(
      inferBusinessName(['Acme Dental | Family dentist in Leeds'], 'www.acmedental.co.uk'),
    ).toBe('Acme Dental');
  });

  it('returns null rather than guessing when no segment is supported', () => {
    expect(inferBusinessName(['Home'], 'example.com')).toBeNull();
    expect(inferBusinessName([], 'example.com')).toBeNull();
  });
});

describe('analysisBusinessName', () => {
  it('prefers a stored name, then titles, then the domain', () => {
    expect(analysisBusinessName({ businessName: 'Stored Co' }, 'x.com')).toBe('Stored Co');
    expect(
      analysisBusinessName(
        { pages: [{ title: 'Menu - Blue Door Cafe' }, { title: 'Visit - Blue Door Cafe' }] },
        'bluedoor.example',
      ),
    ).toBe('Blue Door Cafe');
    expect(analysisBusinessName(null, 'x.com')).toBe('x.com');
  });
});
