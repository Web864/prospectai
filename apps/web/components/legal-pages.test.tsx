import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LegalPage } from './legal-pages';

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

const text = () => document.body.textContent ?? '';

describe('privacy policy', () => {
  it('is a final policy, not a draft, and carries the Limited Use statement', () => {
    vi.stubEnv('AI_PROVIDER', 'gemini');
    render(<LegalPage kind="privacy" />);
    expect(text()).not.toMatch(/Draft pending|legal review|reviewed version/i);
    expect(text()).toMatch(/Last updated/);
    expect(screen.getByRole('heading', { name: 'Chrome Web Store User Data Policy' })).toBeTruthy();
    expect(text()).toMatch(
      /adheres to the Chrome Web Store User Data Policy, including the Limited Use requirements/,
    );
    expect(screen.getByRole('link', { name: 'contact form' }).getAttribute('href')).toBe(
      '/contact',
    );
  });

  it('names Google Gemini and describes the unpaid-tier terms by default', () => {
    vi.stubEnv('AI_PROVIDER', 'gemini');
    vi.stubEnv('GEMINI_API_TIER', '');
    render(<LegalPage kind="privacy" />);
    expect(screen.getByRole('heading', { name: 'AI processing (Google Gemini)' })).toBeTruthy();
    expect(text()).toMatch(/unpaid tier of the Gemini API/);
    expect(text()).toMatch(/human reviewers may read/);
    expect(text()).toMatch(/European Economic Area, Switzerland or the United Kingdom/);
    expect(text()).toMatch(/email addresses and phone numbers are removed/);
  });

  it('switches to the paid-tier description when GEMINI_API_TIER=paid', () => {
    vi.stubEnv('AI_PROVIDER', 'gemini');
    vi.stubEnv('GEMINI_API_TIER', 'paid');
    render(<LegalPage kind="privacy" />);
    expect(text()).toMatch(/uses the paid Gemini API/);
    expect(text()).not.toMatch(/unpaid tier/);
  });

  it('terms are no longer marked as a draft', () => {
    render(<LegalPage kind="terms" />);
    expect(text()).not.toMatch(/Draft pending|legal review|reviewed version/i);
    expect(text()).toMatch(/at least 18 years old/);
  });
});
