import { describe, expect, it } from 'vitest';
import { OpenAiProvider, analyzeBusiness } from '../src/index';

describe('OpenAI provider response contract', () => {
  it.each([
    [429, 'quota'],
    [401, 'authorization'],
    [503, 'overloaded'],
    [404, 'provider'],
  ] as const)(
    'classifies HTTP %i without retrying the provider request',
    async (status, reason) => {
      let calls = 0;
      const provider = new OpenAiProvider(
        { apiKey: 'test-only', model: 'test-model', baseUrl: 'https://api.openai.com/v1' },
        async () => {
          calls++;
          return new Response(null, { status });
        },
      );
      await expect(
        provider.analyzeBusiness({
          domain: 'test.example',
          title: null,
          description: null,
          headings: [],
          boundedText: '',
        }),
      ).rejects.toMatchObject({
        code: 'AI_UNAVAILABLE',
        details: { reason, providerStatus: status },
      });
      expect(calls).toBe(1);
    },
  );
  it('falls back to the next model only after a temporary overload', async () => {
    const models: string[] = [];
    const provider = new OpenAiProvider(
      {
        apiKey: 'test-only',
        model: 'busy-model',
        baseUrl: 'https://api.openai.com/v1',
        fallbackModels: ['spare-model'],
      },
      async (_url, init) => {
        const model = (JSON.parse(String(init?.body)) as { model: string }).model;
        models.push(model);
        if (model === 'busy-model') return new Response(null, { status: 503 });
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    companyName: 'Spare',
                    summary: 'Summary.',
                    confidence: 0.8,
                  }),
                },
              },
            ],
          }),
          { status: 200 },
        );
      },
    );
    await expect(
      analyzeBusiness(provider, {
        domain: 'test.example',
        title: null,
        description: null,
        headings: [],
        boundedText: '',
      }),
    ).resolves.toMatchObject({ companyName: 'Spare' });
    expect(models).toEqual(['busy-model', 'spare-model']);
  });
  it('falls back to the next model after a timeout', async () => {
    const models: string[] = [];
    const provider = new OpenAiProvider(
      {
        apiKey: 'test-only',
        model: 'slow-model',
        baseUrl: 'https://api.openai.com/v1',
        fallbackModels: ['spare-model'],
      },
      async (_url, init) => {
        const model = (JSON.parse(String(init?.body)) as { model: string }).model;
        models.push(model);
        if (model === 'slow-model') throw new DOMException('Timed out', 'TimeoutError');
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({ companyName: 'Spare', summary: 'S.', confidence: 0.8 }),
                },
              },
            ],
          }),
          { status: 200 },
        );
      },
    );
    await expect(
      analyzeBusiness(provider, {
        domain: 'test.example',
        title: null,
        description: null,
        headings: [],
        boundedText: '',
      }),
    ).resolves.toMatchObject({ companyName: 'Spare' });
    expect(models).toEqual(['slow-model', 'spare-model']);
  });
  it('stops after three models, and treats a retired model ID as a reason to move on', async () => {
    const models: string[] = [];
    const provider = new OpenAiProvider(
      {
        apiKey: 'test-only',
        model: 'retired',
        baseUrl: 'https://api.openai.com/v1',
        fallbackModels: ['busy-a', 'busy-b', 'never-called'],
      },
      async (_url, init) => {
        const model = (JSON.parse(String(init?.body)) as { model: string }).model;
        models.push(model);
        return new Response(null, { status: model === 'retired' ? 404 : 503 });
      },
    );
    await expect(
      provider.analyzeBusiness({
        domain: 'example.com',
        title: null,
        description: null,
        headings: [],
        boundedText: '',
      }),
    ).rejects.toMatchObject({ details: { reason: 'overloaded' } });
    expect(models).toEqual(['retired', 'busy-a', 'busy-b']);
  });

  it('does not use the fallback model for quota or authorization failures', async () => {
    let calls = 0;
    const provider = new OpenAiProvider(
      {
        apiKey: 'test-only',
        model: 'primary',
        baseUrl: 'https://api.openai.com/v1',
        fallbackModels: ['spare-model'],
      },
      async () => {
        calls++;
        return new Response(null, { status: 429 });
      },
    );
    await expect(
      provider.analyzeBusiness({
        domain: 'test.example',
        title: null,
        description: null,
        headings: [],
        boundedText: '',
      }),
    ).rejects.toMatchObject({ details: { reason: 'quota' } });
    expect(calls).toBe(1);
  });
  it('classifies a provider timeout as a non-fatal AI timeout', async () => {
    const provider = new OpenAiProvider(
      { apiKey: 'test-only', model: 'test-model', baseUrl: 'https://api.openai.com/v1' },
      async () => {
        throw new DOMException('Timed out', 'TimeoutError');
      },
    );
    await expect(
      provider.analyzeBusiness({
        domain: 'test.example',
        title: null,
        description: null,
        headings: [],
        boundedText: '',
      }),
    ).rejects.toMatchObject({ details: { reason: 'timeout' } });
  });
  it.each([
    'https://api.openai.com/v1',
    'https://generativelanguage.googleapis.com/v1beta/openai/',
  ])('preserves the endpoint path and validates the response for %s', async (baseUrl) => {
    const provider = new OpenAiProvider(
      {
        apiKey: 'test-key',
        model: 'test-model',
        baseUrl,
      },
      async (url) => {
        expect(String(url)).toBe(`${baseUrl.replace(/\/$/, '')}/chat/completions`);
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    companyName: 'Example Company',
                    summary: 'A concise evidence-based business summary.',
                    confidence: 0.9,
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      },
    );

    const result = await analyzeBusiness(provider, {
      domain: 'example.com',
      title: 'Example Company',
      description: 'A business website.',
      headings: ['About'],
      boundedText: 'Evidence from the public page.',
    });

    expect(result).toEqual({
      companyName: 'Example Company',
      summary: 'A concise evidence-based business summary.',
      confidence: 0.9,
    });
  });
});
