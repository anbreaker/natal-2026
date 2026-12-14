// Prints who opened their greeting: joins the counts in the store (by file id) with the local
// names in greetings.local.json. Names and codes never leave this machine.
// Usage: vercel env pull .env.local && npm run greetings:opens [-- <source.json>]
// Runs on plain Node (type stripping): local imports need their `.ts` extension.
import { readFile } from 'node:fs/promises';

import type { KdfParams } from '../src/app/features/access/models/encrypted-greeting.model.ts';
import type { GreetingRecipient } from './encrypt-greetings.ts';

import { GREETING_KDF } from '../src/app/features/access/const/access.const.ts';
import { deriveGreetingSecrets } from '../src/app/features/access/utils/greeting-crypto.ts';

const DEFAULT_SOURCE_PATH = 'greetings.local.json';
// Same key layout as api/_lib/upstash-store.ts, which writes the counts.
const OPENS_KEY_PREFIX = 'opens:';

interface StoreEnv {
  KV_REST_API_READ_ONLY_TOKEN?: string;
  KV_REST_API_TOKEN?: string;
  KV_REST_API_URL?: string;
}

interface ReportOptions {
  env: StoreEnv;
  kdf?: KdfParams;
  sourcePath?: string;
}

/** HGETALL answers a flat [field, value, field, value...] list; empty when never opened. */
const toFields = (flat: string[]): Record<string, string> =>
  Object.fromEntries(
    flat.flatMap((field, index) => (index % 2 === 0 ? [[field, flat[index + 1]]] : []))
  );

const describeOpens = (name: string, { count, first, last }: Record<string, string>): string =>
  count ? `${name}: ${count} opens (first ${first}, last ${last})` : `${name}: not opened yet`;

export const reportGreetingOpens = async ({
  env,
  kdf = GREETING_KDF,
  sourcePath = DEFAULT_SOURCE_PATH,
}: ReportOptions): Promise<string> => {
  const url = env.KV_REST_API_URL;
  // The read-only token is enough here; fall back to the full one if that is all there is.
  const token = env.KV_REST_API_READ_ONLY_TOKEN ?? env.KV_REST_API_TOKEN;
  if (!url || !token) {
    throw new Error(
      'Missing KV_REST_API_URL or KV_REST_API_TOKEN: run `vercel env pull .env.local` first.'
    );
  }

  const { recipients } = JSON.parse(await readFile(sourcePath, 'utf8')) as {
    recipients: GreetingRecipient[];
  };
  const opened = recipients.filter(({ code }) => code !== undefined);
  const ids = await Promise.all(
    opened.map(async ({ code = '' }) => (await deriveGreetingSecrets(code, kdf)).id)
  );

  const response = await fetch(`${url}/pipeline`, {
    body: JSON.stringify(ids.map((id) => ['HGETALL', `${OPENS_KEY_PREFIX}${id}`])),
    headers: { Authorization: `Bearer ${token}` },
    method: 'POST',
  });
  if (!response.ok) throw new Error(`Upstash answered ${response.status}`);
  const results = (await response.json()) as { result: string[] }[];

  return opened
    .map(({ name }, index) => describeOpens(name, toFields(results[index]?.result ?? [])))
    .join('\n');
};

if (import.meta.main) {
  const sourcePath = process.argv[2];
  console.log(
    await reportGreetingOpens({ env: process.env, ...(sourcePath ? { sourcePath } : {}) })
  );
}
