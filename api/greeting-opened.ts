import { createHash, timingSafeEqual } from 'node:crypto';

import type { OpenStore } from './_lib/open-store.js';

import receiptHashes from './_data/open-receipts.json' with { type: 'json' };
import { createUpstashStore } from './_lib/upstash-store.js';

export type { OpenStore } from './_lib/open-store.js';

/** Two 64-char hex fields fit well under this; anything bigger is not from the app. */
const MAX_BODY_LENGTH = 512;
const HEX_64 = /^[0-9a-f]{64}$/;

interface OpenHandlerDeps {
  now: () => Date;
  /** While true, genuine opens are acknowledged but not stored, so nobody's visit counts. */
  paused?: boolean;
  /** Greeting id to the SHA-256 hex of its open receipt, written by `npm run greetings:encrypt`. */
  receipts: Record<string, string>;
  store: OpenStore | null;
}

interface OpenReport {
  id: string;
  receipt: string;
}

const isOpenReport = (value: unknown): value is OpenReport => {
  const { id, receipt } = (value ?? {}) as Partial<Record<keyof OpenReport, unknown>>;

  return (
    typeof id === 'string' && typeof receipt === 'string' && HEX_64.test(id) && HEX_64.test(receipt)
  );
};

const parseReport = (body: string): OpenReport | null => {
  if (body.length > MAX_BODY_LENGTH) return null;
  try {
    const parsed: unknown = JSON.parse(body);

    return isOpenReport(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

// Only someone who knew the code can derive the receipt, so a public file id alone counts nothing.
const isGenuineOpen = ({ id, receipt }: OpenReport, receipts: Record<string, string>): boolean => {
  const expected = Object.hasOwn(receipts, id) ? receipts[id] : undefined;
  if (!expected) return false;
  const actual = createHash('sha256').update(receipt).digest('hex');

  // timingSafeEqual throws on different lengths; a hand-edited receipts file must not crash this.
  return (
    actual.length === expected.length && timingSafeEqual(Buffer.from(actual), Buffer.from(expected))
  );
};

/** Set GREETING_OPENS_PAUSED=true in Vercel and redeploy to stop counting; existing counts stay. */
export const isOpenCountPaused = (env: { GREETING_OPENS_PAUSED?: string }): boolean =>
  env.GREETING_OPENS_PAUSED === 'true';

export const createOpenHandler =
  ({ now, paused = false, receipts, store }: OpenHandlerDeps) =>
  async (request: Request): Promise<Response> => {
    const report = parseReport(await request.text());
    if (!report) return new Response(null, { status: 400 });
    if (!isGenuineOpen(report, receipts)) return new Response(null, { status: 403 });
    // 204 like a recorded open, so pausing changes nothing a visitor can see.
    if (paused) return new Response(null, { status: 204 });
    if (!store) return new Response(null, { status: 503 });

    try {
      await store.record(report.id, now());
    } catch {
      return new Response(null, { status: 502 });
    }

    return new Response(null, { status: 204 });
  };

export const POST = createOpenHandler({
  now: () => new Date(),
  paused: isOpenCountPaused(process.env),
  receipts: receiptHashes,
  store: createUpstashStore(process.env),
});
