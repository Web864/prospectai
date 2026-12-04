import { describe, expect, it } from 'vitest';
import { pitchFormatLabel } from './pitch-format';

describe('pitchFormatLabel', () => {
  it('maps known formats to readable labels', () => {
    expect(pitchFormatLabel('cold_email')).toBe('Cold email');
    expect(pitchFormatLabel('follow_up')).toBe('Follow-up');
  });
  it('humanizes unknown formats', () => {
    expect(pitchFormatLabel('sms_text')).toBe('Sms text');
  });
});
