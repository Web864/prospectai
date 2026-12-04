import { describe, expect, it } from 'vitest';
import { inlineAnalysisEnabled } from './inline-analysis';

describe('inlineAnalysisEnabled', () => {
  it('turns on automatically on Vercel, where no worker process runs', () => {
    expect(inlineAnalysisEnabled({ VERCEL: '1' })).toBe(true);
    expect(inlineAnalysisEnabled({})).toBe(false);
  });

  it('respects an explicit setting', () => {
    expect(inlineAnalysisEnabled({ VERCEL: '1', ANALYSIS_INLINE_WORKER: 'false' })).toBe(false);
    expect(inlineAnalysisEnabled({ ANALYSIS_INLINE_WORKER: 'true' })).toBe(true);
  });
});
