import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { PUBLIC_GREETING_CODE } from '../src/app/features/access/const/access.const.ts';
import type { KdfParams } from '../src/app/features/access/models/encrypted-greeting.model.ts';
import type { GreetingData } from '../src/app/features/greeting/models/greeting.model.ts';

import {
  decryptGreeting,
  deriveGreetingSecrets,
  hashOpenReceipt,
} from '../src/app/features/access/utils/greeting-crypto.ts';
import {
  encryptGreetingsFile,
  encryptRecipients,
  type GreetingRecipient,
} from './encrypt-greetings.ts';
import { PASSPHRASE_WORDS } from './passphrase-words.ts';

const TEST_KDF: KdfParams = { iterations: 1000, salt: 'dGVzdC1zYWx0LTEyMzQ1Ng==' };

const greeting = (text: string): GreetingData => ({
  messageKey: 'greeting.defaultTitle',
  messages: { en: `${text} en`, es: `${text} es`, pt: `${text} pt` },
});

const recipient = (name: string, code?: string): GreetingRecipient => ({
  ...(code === undefined ? {} : { code }),
  greeting: greeting(`Hola ${name}`),
  name,
});

describe('encryptRecipients', () => {
  it('should generate a 5-word code from the word list when a recipient has none', async () => {
    const { recipients } = await encryptRecipients([recipient('Ana')], TEST_KDF);
    const words = recipients[0].code?.split('-') ?? [];

    expect(words).toHaveLength(5);
    expect(words.every((word) => PASSPHRASE_WORDS.includes(word))).toBe(true);
  });

  it('should generate codes that pass its own checks when the script runs again', async () => {
    const first = await encryptRecipients(
      Array.from({ length: 200 }, (_, index) => recipient(`R${index}`)),
      TEST_KDF
    );

    await expect(encryptRecipients(first.recipients, TEST_KDF)).resolves.toBeDefined();
  });

  it('should keep a given code in its normalized form', async () => {
    const { recipients } = await encryptRecipients(
      [recipient('Ana', ' Reno Faro Canela Siete LUNA ')],
      TEST_KDF
    );

    expect(recipients[0].code).toBe('reno-faro-canela-siete-luna');
  });

  it('should publish one file per recipient that only its code decrypts', async () => {
    const { files, recipients } = await encryptRecipients(
      [recipient('Ana'), recipient('Bruno')],
      TEST_KDF
    );

    expect(files).toHaveLength(2);
    for (const [index, { code }] of recipients.entries()) {
      const { id, key } = await deriveGreetingSecrets(code ?? '', TEST_KDF);
      const file = files.find((candidate) => candidate.id === id);

      expect(file).toBeDefined();
      expect(JSON.parse(await decryptGreeting(file!.payload, key))).toEqual(
        recipients[index].greeting
      );
    }
  });

  it('should reject a given code with fewer than 5 words', async () => {
    await expect(encryptRecipients([recipient('Ana', 'reno-faro')], TEST_KDF)).rejects.toThrow(
      'Ana: the code must have at least 5 words'
    );
  });

  it.each(['1-1-1-1-1', 'reno-reno-reno-reno-reno', 'a-b-c-d-e'])(
    'should reject the guessable code "%s"',
    async (code) => {
      await expect(encryptRecipients([recipient('Ana', code)], TEST_KDF)).rejects.toThrow(
        'Ana: the code is too easy to guess, use 5 different words of 3 or more letters'
      );
    }
  );

  it('should reject two recipients with the same code', async () => {
    const code = 'reno-faro-canela-siete-luna';

    await expect(
      encryptRecipients([recipient('Ana', code), recipient('Bruno', code.toUpperCase())], TEST_KDF)
    ).rejects.toThrow('Bruno: the code is already used by another recipient');
  });

  it('should reject a personal title that misses a language', async () => {
    const partial = recipient('Ana');
    partial.greeting.titles = { en: 'Merry Christmas, Ana', es: 'Feliz Navidad, Ana', pt: '' };

    await expect(encryptRecipients([partial], TEST_KDF)).rejects.toThrow(
      'Ana: missing title for "pt"'
    );
  });

  it('should publish a personal title encrypted with the message', async () => {
    const personal = recipient('Ana', 'reno-faro-canela-siete-luna');
    personal.greeting.titles = {
      en: 'Merry Christmas, Ana',
      es: 'Feliz Navidad, Ana',
      pt: 'Feliz Natal, Ana',
    };

    const { files } = await encryptRecipients([personal], TEST_KDF);
    const { key } = await deriveGreetingSecrets('reno-faro-canela-siete-luna', TEST_KDF);

    expect(JSON.stringify(files[0].payload)).not.toContain('Ana');
    expect(JSON.parse(await decryptGreeting(files[0].payload, key)).titles).toEqual(
      personal.greeting.titles
    );
  });

  it('should reject a greeting with a missing language', async () => {
    const incomplete = recipient('Ana');
    incomplete.greeting.messages.pt = ' ';

    await expect(encryptRecipients([incomplete], TEST_KDF)).rejects.toThrow(
      'Ana: missing message for "pt"'
    );
  });
});

describe('PASSPHRASE_WORDS', () => {
  it('should hold 256 unique words so one random byte picks any of them', () => {
    expect(PASSPHRASE_WORDS).toHaveLength(256);
    expect(new Set(PASSPHRASE_WORDS).size).toBe(256);
  });
});

describe('encryptGreetingsFile', () => {
  let workDir: string;

  beforeEach(async () => {
    workDir = await mkdtemp(join(tmpdir(), 'natal-greetings-'));
  });

  afterEach(async () => {
    await rm(workDir, { force: true, recursive: true });
  });

  it('should write codes back to the source and replace the output folder with ciphertext', async () => {
    const sourcePath = join(workDir, 'greetings.local.json');
    const outDir = join(workDir, 'greetings');
    const receiptsPath = join(workDir, 'open-receipts.json');
    await writeFile(sourcePath, JSON.stringify({ recipients: [recipient('Ana')] }));
    await encryptGreetingsFile({ kdf: TEST_KDF, outDir, receiptsPath, sourcePath });
    const staleFile = join(outDir, 'stale.json');
    await writeFile(staleFile, '{}');

    const printed = await encryptGreetingsFile({ kdf: TEST_KDF, outDir, receiptsPath, sourcePath });

    const source = JSON.parse(await readFile(sourcePath, 'utf8')) as {
      recipients: GreetingRecipient[];
    };
    const code = source.recipients[0].code ?? '';
    const { id } = await deriveGreetingSecrets(code, TEST_KDF);
    const published = await readdir(outDir);
    const content = await readFile(join(outDir, `${id}.json`), 'utf8');

    expect(code.split('-')).toHaveLength(5);
    expect(published).toEqual([`${id}.json`]);
    expect(content).not.toContain('Hola Ana');
    expect(printed).toContain(`Ana: ${code}`);
  });

  it('should write the SHA-256 of each open receipt keyed by greeting id, and nothing else', async () => {
    const sourcePath = join(workDir, 'greetings.local.json');
    const receiptsPath = join(workDir, 'api', 'open-receipts.json');
    await writeFile(
      sourcePath,
      JSON.stringify({ recipients: [recipient('Ana', 'reno-faro-canela-siete-luna')] })
    );

    await encryptGreetingsFile({
      kdf: TEST_KDF,
      outDir: join(workDir, 'out'),
      receiptsPath,
      sourcePath,
    });

    const { id, receipt } = await deriveGreetingSecrets('reno-faro-canela-siete-luna', TEST_KDF);
    const written = await readFile(receiptsPath, 'utf8');
    expect(JSON.parse(written)).toEqual({ [id]: await hashOpenReceipt(receipt) });
    expect(written).not.toContain(receipt);
    expect(written).not.toContain('Ana');
  });

  it('should warn when no greeting answers the "no code" link', async () => {
    const sourcePath = join(workDir, 'greetings.local.json');
    await writeFile(sourcePath, JSON.stringify({ recipients: [recipient('Ana')] }));

    const printed = await encryptGreetingsFile({
      kdf: TEST_KDF,
      outDir: join(workDir, 'out'),
      receiptsPath: join(workDir, 'open-receipts.json'),
      sourcePath,
    });

    expect(printed).toContain(
      `Warning: no greeting uses the public code "${PUBLIC_GREETING_CODE}", so the "no code" link opens nothing.`
    );
  });

  it('should not warn when the general greeting uses the public code', async () => {
    const sourcePath = join(workDir, 'greetings.local.json');
    await writeFile(
      sourcePath,
      JSON.stringify({ recipients: [recipient('General', PUBLIC_GREETING_CODE)] })
    );

    const printed = await encryptGreetingsFile({
      kdf: TEST_KDF,
      outDir: join(workDir, 'out'),
      receiptsPath: join(workDir, 'open-receipts.json'),
      sourcePath,
    });

    expect(printed).toBe(`General: ${PUBLIC_GREETING_CODE}`);
  });
});
