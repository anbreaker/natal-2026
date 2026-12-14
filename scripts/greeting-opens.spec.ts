import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { KdfParams } from '../src/app/features/access/models/encrypted-greeting.model.ts';

import { deriveGreetingSecrets } from '../src/app/features/access/utils/greeting-crypto.ts';
import { reportGreetingOpens } from './greeting-opens.ts';

const TEST_KDF: KdfParams = { iterations: 1000, salt: 'dGVzdC1zYWx0LTEyMzQ1Ng==' };
const ANA_CODE = 'reno-faro-canela-siete-luna';
const LUIS_CODE = 'reno-faro-canela-siete-sol';
const ENV = { KV_REST_API_TOKEN: 'token', KV_REST_API_URL: 'https://example.upstash.io' };

const recipient = (name: string, code: string): object => ({
  code,
  greeting: { messageKey: 'greeting.defaultTitle', messages: { en: 'x', es: 'x', pt: 'x' } },
  name,
});

describe('reportGreetingOpens', () => {
  let workDir: string;
  let sourcePath: string;

  beforeEach(async () => {
    workDir = await mkdtemp(join(tmpdir(), 'greeting-opens-'));
    sourcePath = join(workDir, 'greetings.local.json');
    await writeFile(
      sourcePath,
      JSON.stringify({ recipients: [recipient('Ana', ANA_CODE), recipient('Luis', LUIS_CODE)] })
    );
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    await rm(workDir, { force: true, recursive: true });
  });

  it('should list each recipient by name with their opens, sending only ids to the store', async () => {
    const { id: anaId } = await deriveGreetingSecrets(ANA_CODE, TEST_KDF);
    const { id: luisId } = await deriveGreetingSecrets(LUIS_CODE, TEST_KDF);
    const fetchMock = vi.fn(async () =>
      Response.json([
        {
          result: [
            'count',
            '2',
            'first',
            '2026-12-24T20:00:00.000Z',
            'last',
            '2026-12-25T09:30:00.000Z',
          ],
        },
        { result: [] },
      ])
    );
    vi.stubGlobal('fetch', fetchMock);

    const printed = await reportGreetingOpens({ env: ENV, kdf: TEST_KDF, sourcePath });

    expect(fetchMock).toHaveBeenCalledWith('https://example.upstash.io/pipeline', {
      body: JSON.stringify([
        ['HGETALL', `opens:${anaId}`],
        ['HGETALL', `opens:${luisId}`],
      ]),
      headers: { Authorization: 'Bearer token' },
      method: 'POST',
    });
    expect(printed).toBe(
      [
        'Ana: 2 opens (first 2026-12-24T20:00:00.000Z, last 2026-12-25T09:30:00.000Z)',
        'Luis: not opened yet',
      ].join('\n')
    );
  });

  it('should explain which variables are missing instead of calling the store', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(reportGreetingOpens({ env: {}, kdf: TEST_KDF, sourcePath })).rejects.toThrow(
      'Missing KV_REST_API_URL or KV_REST_API_TOKEN: run `vercel env pull .env.local` first.'
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
