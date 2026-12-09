import { describe, expect, it } from 'vitest';
import { newSupportReference, supportRequestSchema } from './support';

describe('support request validation', () => {
  it('accepts a complete request and normalizes the email', () => {
    const parsed = supportRequestSchema.parse({
      email: ' Owner@Example.COM ',
      topic: 'privacy',
      message: 'Please delete my account and its data.',
    });
    expect(parsed.email).toBe('owner@example.com');
    expect(parsed.topic).toBe('privacy');
  });

  it('rejects missing email, unknown topics and short or oversized messages', () => {
    const base = { email: 'a@b.co', topic: 'support', message: 'Long enough message.' };
    expect(supportRequestSchema.safeParse({ ...base, email: 'nope' }).success).toBe(false);
    expect(supportRequestSchema.safeParse({ ...base, topic: 'sales' }).success).toBe(false);
    expect(supportRequestSchema.safeParse({ ...base, message: 'short' }).success).toBe(false);
    expect(supportRequestSchema.safeParse({ ...base, message: 'x'.repeat(5_001) }).success).toBe(
      false,
    );
  });

  it('creates readable, unguessable references', () => {
    expect(newSupportReference()).toMatch(/^PA-[0-9A-F]{8}$/);
    expect(newSupportReference()).not.toBe(newSupportReference());
  });
});
