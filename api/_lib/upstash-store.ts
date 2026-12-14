import type { OpenStore } from './open-store.js';

/** Names the Vercel Marketplace integration for Upstash sets on the project. */
interface UpstashEnv {
  KV_REST_API_TOKEN?: string;
  KV_REST_API_URL?: string;
}

const OPENS_KEY_PREFIX = 'opens:';

/** Talks to Upstash over its REST API with plain fetch, so the function needs no SDK. */
export const createUpstashStore = ({
  KV_REST_API_TOKEN: token,
  KV_REST_API_URL: url,
}: UpstashEnv): OpenStore | null => {
  if (!token || !url) return null;

  return {
    async record(id: string, openedAt: Date): Promise<void> {
      const key = `${OPENS_KEY_PREFIX}${id}`;
      const time = openedAt.toISOString();
      const response = await fetch(`${url}/pipeline`, {
        body: JSON.stringify([
          ['HINCRBY', key, 'count', 1],
          ['HSETNX', key, 'first', time],
          ['HSET', key, 'last', time],
        ]),
        headers: { Authorization: `Bearer ${token}` },
        method: 'POST',
      });
      if (!response.ok) throw new Error(`Upstash answered ${response.status}`);
    },
  };
};
