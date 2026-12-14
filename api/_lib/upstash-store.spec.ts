// @vitest-environment node
import { createUpstashStore } from './upstash-store.js';

const ID = 'a'.repeat(64);
const NOW = new Date('2026-12-24T20:00:00.000Z');

describe('createUpstashStore', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should be null when the store credentials are missing', () => {
    expect(createUpstashStore({})).toBeNull();
  });

  it('should count the open and keep the first and last time in one pipeline call', async () => {
    const fetchMock = vi.fn(async () =>
      Response.json([{ result: 1 }, { result: 1 }, { result: 1 }])
    );
    vi.stubGlobal('fetch', fetchMock);
    const store = createUpstashStore({
      KV_REST_API_TOKEN: 'token',
      KV_REST_API_URL: 'https://example.upstash.io',
    });

    await store?.record(ID, NOW);

    expect(fetchMock).toHaveBeenCalledWith('https://example.upstash.io/pipeline', {
      body: JSON.stringify([
        ['HINCRBY', `opens:${ID}`, 'count', 1],
        ['HSETNX', `opens:${ID}`, 'first', NOW.toISOString()],
        ['HSET', `opens:${ID}`, 'last', NOW.toISOString()],
      ]),
      headers: { Authorization: 'Bearer token' },
      method: 'POST',
    });
  });

  it('should reject when the store answers with an error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('unauthorized', { status: 401 }))
    );
    const store = createUpstashStore({
      KV_REST_API_TOKEN: 'token',
      KV_REST_API_URL: 'https://example.upstash.io',
    });

    await expect(store?.record(ID, NOW)).rejects.toThrow('401');
  });
});
