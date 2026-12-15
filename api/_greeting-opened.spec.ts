// @vitest-environment node
import { createHash } from 'node:crypto';

import { createOpenHandler, isOpenCountPaused, type OpenStore } from './greeting-opened.js';

const ID = 'a'.repeat(64);
const RECEIPT = 'b'.repeat(64);
const RECEIPTS = { [ID]: createHash('sha256').update(RECEIPT).digest('hex') };
const NOW = new Date('2026-12-24T20:00:00.000Z');

const openRequest = (body: unknown): Request =>
  new Request('https://natal2026.rootdevs.es/api/greeting-opened', {
    body: typeof body === 'string' ? body : JSON.stringify(body),
    method: 'POST',
  });

const createStore = (): OpenStore & { record: ReturnType<typeof vi.fn> } => ({
  record: vi.fn(async () => undefined),
});

describe('greeting-opened', () => {
  it('should record the open of a greeting whose receipt matches, with the time', async () => {
    const store = createStore();
    const handle = createOpenHandler({ now: () => NOW, receipts: RECEIPTS, store });

    const response = await handle(openRequest({ id: ID, receipt: RECEIPT }));

    expect(response.status).toBe(204);
    expect(store.record).toHaveBeenCalledWith(ID, NOW);
  });

  it('should refuse a known id with a receipt that does not match, without recording it', async () => {
    const store = createStore();
    const handle = createOpenHandler({ now: () => NOW, receipts: RECEIPTS, store });

    const response = await handle(openRequest({ id: ID, receipt: 'c'.repeat(64) }));

    expect(response.status).toBe(403);
    expect(store.record).not.toHaveBeenCalled();
  });

  it('should refuse an id that has no greeting, without recording it', async () => {
    const store = createStore();
    const handle = createOpenHandler({ now: () => NOW, receipts: RECEIPTS, store });

    const response = await handle(openRequest({ id: 'd'.repeat(64), receipt: RECEIPT }));

    expect(response.status).toBe(403);
    expect(store.record).not.toHaveBeenCalled();
  });

  it.each([
    ['not JSON', 'nope'],
    ['a missing receipt', { id: ID }],
    ['an id that is not 64 hex chars', { id: 'constructor', receipt: RECEIPT }],
    ['an oversized body', { id: ID, padding: 'x'.repeat(2000), receipt: RECEIPT }],
  ])('should reject %s as a bad request', async (_case, body) => {
    const store = createStore();
    const handle = createOpenHandler({ now: () => NOW, receipts: RECEIPTS, store });

    const response = await handle(openRequest(body));

    expect(response.status).toBe(400);
    expect(store.record).not.toHaveBeenCalled();
  });

  it('should answer 503 when no store is configured', async () => {
    const handle = createOpenHandler({ now: () => NOW, receipts: RECEIPTS, store: null });

    const response = await handle(openRequest({ id: ID, receipt: RECEIPT }));

    expect(response.status).toBe(503);
  });

  it('should accept a genuine open without recording it while counting is paused', async () => {
    const store = createStore();
    const handle = createOpenHandler({ now: () => NOW, paused: true, receipts: RECEIPTS, store });

    const response = await handle(openRequest({ id: ID, receipt: RECEIPT }));

    expect(response.status).toBe(204);
    expect(store.record).not.toHaveBeenCalled();
  });

  it.each([
    ['true', true],
    ['false', false],
    [undefined, false],
  ])('should read GREETING_OPENS_PAUSED=%s as paused: %s', (value, expected) => {
    expect(isOpenCountPaused({ GREETING_OPENS_PAUSED: value })).toBe(expected);
  });

  it('should answer 502 when the store fails', async () => {
    const store = createStore();
    store.record.mockRejectedValue(new Error('store down'));
    const handle = createOpenHandler({ now: () => NOW, receipts: RECEIPTS, store });

    const response = await handle(openRequest({ id: ID, receipt: RECEIPT }));

    expect(response.status).toBe(502);
  });
});
