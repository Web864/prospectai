import { describe, expect, it } from 'vitest';
import { apiError } from './index';

describe('apiError', () => {
  it('reports a missing or unmigrated database as a clear 503, not a generic 500', async () => {
    const missing = Object.assign(new Error('Environment variable not found: DATABASE_URL.'), {
      name: 'PrismaClientInitializationError',
    });
    const unmigrated = Object.assign(new Error('The table does not exist.'), { code: 'P2021' });
    for (const error of [missing, unmigrated]) {
      const response = apiError(error, 'request-1');
      expect(response.status).toBe(503);
      const body = await response.json();
      expect(body.error.code).toBe('BACKEND_UNAVAILABLE');
      expect(body.error.message).not.toMatch(/DATABASE_URL/);
    }
  });

  it('keeps unknown failures as a generic 500', () => {
    expect(apiError(new Error('boom'), 'request-2').status).toBe(500);
  });
});
