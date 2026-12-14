// Encrypts the local greetings source into public files that only each recipient's code opens.
// Usage: npm run greetings:encrypt [-- <source.json>]   (default source: greetings.local.json)
// Runs on plain Node (type stripping): local imports need their `.ts` extension.
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import type {
  EncryptedGreeting,
  KdfParams,
} from '../src/app/features/access/models/encrypted-greeting.model.ts';
import type { GreetingData } from '../src/app/features/greeting/models/greeting.model.ts';

import { SUPPORTED_LANGS } from '../src/app/core/const/lang.const.ts';
import {
  GREETING_FILE_EXTENSION,
  GREETING_KDF,
  GREETINGS_DIR,
  PUBLIC_GREETING_CODE,
} from '../src/app/features/access/const/access.const.ts';
import {
  deriveGreetingSecrets,
  encryptGreeting,
  hashOpenReceipt,
  normalizeCode,
} from '../src/app/features/access/utils/greeting-crypto.ts';
import { PASSPHRASE_WORDS } from './passphrase-words.ts';

const CODE_WORD_COUNT = 5;
// Matches the shortest word of the generated list, so hand-written codes are never weaker.
const MIN_WORD_LENGTH = 3;
const DEFAULT_SOURCE_PATH = 'greetings.local.json';
const DEFAULT_OUT_DIR = join('public', GREETINGS_DIR);
// Read by api/greeting-opened.ts; the `_` folder keeps Vercel from turning it into a function.
const DEFAULT_RECEIPTS_PATH = join('api', '_data', 'open-receipts.json');

export interface GreetingRecipient {
  /** Generated when missing, then written back so it stays stable across runs. */
  code?: string;
  greeting: GreetingData;
  /** Local label only: never published. */
  name: string;
}

export interface PublishedGreeting {
  id: string;
  payload: EncryptedGreeting;
  /** SHA-256 of the open receipt: public-safe, it cannot be turned back into the receipt. */
  receiptHash: string;
}

interface GreetingsSource {
  recipients: GreetingRecipient[];
}

interface EncryptFileOptions {
  kdf?: KdfParams;
  outDir?: string;
  receiptsPath?: string;
  sourcePath?: string;
}

// Distinct words, so a generated code also passes the checks for hand-written ones when the
// script reads it back on the next run (5 distinct words out of 256 still give ~40 bits).
const generatePassphrase = (): string => {
  const words = new Set<string>();
  while (words.size < CODE_WORD_COUNT) words.add(PASSPHRASE_WORDS[randomBytes(1)[0]]);

  return [...words].join('-');
};

const assertCompleteGreeting = ({ greeting, name }: GreetingRecipient): void => {
  const missingLang = SUPPORTED_LANGS.find((lang) => !greeting.messages?.[lang]?.trim());
  if (missingLang) throw new Error(`${name}: missing message for "${missingLang}"`);

  // A personal title is optional, but once given it must read right in every language.
  const { titles } = greeting;
  const missingTitle = titles && SUPPORTED_LANGS.find((lang) => !titles[lang]?.trim());
  if (missingTitle) throw new Error(`${name}: missing title for "${missingTitle}"`);
};

const resolveCode = ({ code, name }: GreetingRecipient, usedCodes: Set<string>): string => {
  if (code === undefined) {
    let generated = generatePassphrase();
    while (usedCodes.has(generated)) generated = generatePassphrase();

    return generated;
  }

  const normalized = normalizeCode(code);
  const words = normalized.split('-');
  if (words.length < CODE_WORD_COUNT) {
    throw new Error(`${name}: the code must have at least ${CODE_WORD_COUNT} words`);
  }
  const strongWords = new Set(words.filter((word) => word.length >= MIN_WORD_LENGTH));
  if (strongWords.size < CODE_WORD_COUNT) {
    throw new Error(
      `${name}: the code is too easy to guess, use ${CODE_WORD_COUNT} different words of ${MIN_WORD_LENGTH} or more letters`
    );
  }
  if (usedCodes.has(normalized)) {
    throw new Error(`${name}: the code is already used by another recipient`);
  }

  return normalized;
};

export const encryptRecipients = async (
  recipients: GreetingRecipient[],
  kdf: KdfParams = GREETING_KDF
): Promise<{ files: PublishedGreeting[]; recipients: GreetingRecipient[] }> => {
  const usedCodes = new Set<string>();
  const withCodes = recipients.map((recipient) => {
    assertCompleteGreeting(recipient);
    const code = resolveCode(recipient, usedCodes);
    usedCodes.add(code);

    return { ...recipient, code };
  });

  const files = await Promise.all(
    withCodes.map(async ({ code, greeting }) => {
      const { id, key, receipt } = await deriveGreetingSecrets(code, kdf);

      return {
        id,
        payload: await encryptGreeting(JSON.stringify(greeting), key),
        receiptHash: await hashOpenReceipt(receipt),
      };
    })
  );

  return { files, recipients: withCodes };
};

/** Returns the "name: code" lines to hand out; the output folder is rebuilt from scratch. */
export const encryptGreetingsFile = async ({
  kdf = GREETING_KDF,
  outDir = DEFAULT_OUT_DIR,
  receiptsPath = DEFAULT_RECEIPTS_PATH,
  sourcePath = DEFAULT_SOURCE_PATH,
}: EncryptFileOptions = {}): Promise<string> => {
  const source = JSON.parse(await readFile(sourcePath, 'utf8')) as GreetingsSource;
  const { files, recipients } = await encryptRecipients(source.recipients, kdf);

  await writeFile(sourcePath, `${JSON.stringify({ ...source, recipients }, null, 2)}\n`);
  // Wiping first drops greetings of removed recipients, which would otherwise stay public.
  await rm(outDir, { force: true, recursive: true });
  await mkdir(outDir, { recursive: true });
  await Promise.all(
    files.map(({ id, payload }) =>
      writeFile(join(outDir, `${id}${GREETING_FILE_EXTENSION}`), `${JSON.stringify(payload)}\n`)
    )
  );
  // Rewritten whole, so a removed recipient's greeting stops being counted too.
  await mkdir(dirname(receiptsPath), { recursive: true });
  const receiptHashes = Object.fromEntries(files.map(({ id, receiptHash }) => [id, receiptHash]));
  await writeFile(receiptsPath, `${JSON.stringify(receiptHashes, null, 2)}\n`);

  const lines = recipients.map(({ code, name }) => `${name}: ${code}`);
  if (!recipients.some(({ code }) => code === PUBLIC_GREETING_CODE)) {
    lines.push(
      `Warning: no greeting uses the public code "${PUBLIC_GREETING_CODE}", so the "no code" link opens nothing.`
    );
  }

  return lines.join('\n');
};

if (import.meta.main) {
  const sourcePath = process.argv[2];
  console.log(await encryptGreetingsFile(sourcePath ? { sourcePath } : {}));
}
