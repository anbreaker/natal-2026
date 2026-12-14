// Shared by the app and `scripts/encrypt-greetings.ts`, which runs on plain Node: keep this file
// free of value imports (type-only imports are erased) so Node can load it without a bundler.
import type {
  EncryptedGreeting,
  GreetingSecrets,
  KdfParams,
} from '../models/encrypted-greeting.model';

const AES_KEY_BYTES = 32;
const ID_BYTES = 32;
const RECEIPT_BYTES = 32;
/** One SHA-256 output block: see deriveGreetingSecrets. */
const MASTER_BYTES = 32;
/** Domain separation: id, key and receipt are independent even though they share a master. */
const HKDF_INFO = {
  id: 'natal-2026/greeting-id',
  key: 'natal-2026/greeting-key',
  receipt: 'natal-2026/open-receipt',
} as const;
const IV_BYTES = 12;
const PAYLOAD_VERSION = 1;

const toBase64 = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes));

const fromBase64 = (base64: string): Uint8Array<ArrayBuffer> =>
  Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));

const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

/** Canonical form, so "Reno Faro" and "reno-faro" open the same greeting. */
export const normalizeCode = (rawCode: string): string =>
  rawCode
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .join('-');

const hkdfParams = (info: string): HkdfParams => ({
  hash: 'SHA-256',
  info: new TextEncoder().encode(info),
  name: 'HKDF',
  salt: new Uint8Array(),
});

/**
 * One slow PBKDF2 run yields a master secret; HKDF (fast) splits it into the AES key, the file id
 * and the open receipt. The id must not come from a fast hash of the code, or a file URL could be brute-forced at
 * hash speed. PBKDF2 asks for a single SHA-256 block on purpose: asking it for more output runs it
 * once per block, so visitors would pay that cost several times while attackers pay it once.
 */
export const deriveGreetingSecrets = async (
  rawCode: string,
  { iterations, salt }: KdfParams
): Promise<GreetingSecrets> => {
  const codeKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(normalizeCode(rawCode)),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const masterBits = await crypto.subtle.deriveBits(
    { hash: 'SHA-256', iterations, name: 'PBKDF2', salt: fromBase64(salt) },
    codeKey,
    MASTER_BYTES * 8
  );
  const master = await crypto.subtle.importKey('raw', masterBits, 'HKDF', false, [
    'deriveBits',
    'deriveKey',
  ]);
  const idBits = await crypto.subtle.deriveBits(hkdfParams(HKDF_INFO.id), master, ID_BYTES * 8);
  const receiptBits = await crypto.subtle.deriveBits(
    hkdfParams(HKDF_INFO.receipt),
    master,
    RECEIPT_BYTES * 8
  );
  const key = await crypto.subtle.deriveKey(
    hkdfParams(HKDF_INFO.key),
    master,
    { length: AES_KEY_BYTES * 8, name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt']
  );

  return {
    id: toHex(new Uint8Array(idBits)),
    key,
    receipt: toHex(new Uint8Array(receiptBits)),
  };
};

/** What the server keeps per greeting: it can check a receipt without being able to forge one. */
export const hashOpenReceipt = async (receipt: string): Promise<string> =>
  toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(receipt))));

export const encryptGreeting = async (
  plaintext: string,
  key: CryptoKey
): Promise<EncryptedGreeting> => {
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const data = await crypto.subtle.encrypt(
    { iv, name: 'AES-GCM' },
    key,
    new TextEncoder().encode(plaintext)
  );

  return { data: toBase64(new Uint8Array(data)), iv: toBase64(iv), version: PAYLOAD_VERSION };
};

/** Rejects when the key is wrong or the payload was altered (AES-GCM authenticates it). */
export const decryptGreeting = async (
  payload: EncryptedGreeting,
  key: CryptoKey
): Promise<string> => {
  const plaintext = await crypto.subtle.decrypt(
    { iv: fromBase64(payload.iv), name: 'AES-GCM' },
    key,
    fromBase64(payload.data)
  );

  return new TextDecoder().decode(plaintext);
};
