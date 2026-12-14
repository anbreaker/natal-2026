import type { KdfParams } from '../models/encrypted-greeting.model';
import {
  decryptGreeting,
  deriveGreetingSecrets,
  encryptGreeting,
  hashOpenReceipt,
  normalizeCode,
} from './greeting-crypto';

// Few iterations keep specs fast; production iterations live in access.const.ts.
const TEST_KDF: KdfParams = { iterations: 1000, salt: 'dGVzdC1zYWx0LTEyMzQ1Ng==' };
const CODE = 'reno-faro-canela-siete-luna';
const PLAINTEXT = 'Feliz Navidad, Virginia 🎄';

const sha256Hex = async (text: string): Promise<string> => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));

  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
};

describe('normalizeCode', () => {
  it('should lowercase, strip accents and join words with single hyphens', () => {
    expect(normalizeCode('  Reno  FARO--canela_Árbol ñandú ')).toBe('reno-faro-canela-arbol-nandu');
  });
});

describe('deriveGreetingSecrets', () => {
  it('should derive the same id for equivalent spellings of a code', async () => {
    const canonical = await deriveGreetingSecrets(CODE, TEST_KDF);
    const typed = await deriveGreetingSecrets(' Reno Faro Canela Siete LUNA ', TEST_KDF);

    expect(typed.id).toBe(canonical.id);
  });

  it('should derive different ids for different codes', async () => {
    const first = await deriveGreetingSecrets(CODE, TEST_KDF);
    const second = await deriveGreetingSecrets('reno-faro-canela-siete-sol', TEST_KDF);

    expect(second.id).not.toBe(first.id);
  });

  it('should run PBKDF2 once for a single SHA-256 block, so attackers pay what visitors pay', async () => {
    const deriveBits = vi.spyOn(crypto.subtle, 'deriveBits');

    await deriveGreetingSecrets(CODE, TEST_KDF);

    const pbkdf2Calls = deriveBits.mock.calls.filter(
      ([algorithm]) => (algorithm as Pbkdf2Params).name === 'PBKDF2'
    );
    expect(pbkdf2Calls).toHaveLength(1);
    expect(pbkdf2Calls[0][2]).toBe(256);
    deriveBits.mockRestore();
  });

  it('should derive a 64-char hex id that is not the fast SHA-256 of the code', async () => {
    const { id } = await deriveGreetingSecrets(CODE, TEST_KDF);

    expect(id).toMatch(/^[0-9a-f]{64}$/);
    expect(id).not.toBe(await sha256Hex(CODE));
  });

  it('should derive an open receipt per code that is neither the id nor shared between codes', async () => {
    const canonical = await deriveGreetingSecrets(CODE, TEST_KDF);
    const typed = await deriveGreetingSecrets(' Reno Faro Canela Siete LUNA ', TEST_KDF);
    const other = await deriveGreetingSecrets('reno-faro-canela-siete-sol', TEST_KDF);

    expect(canonical.receipt).toMatch(/^[0-9a-f]{64}$/);
    expect(typed.receipt).toBe(canonical.receipt);
    expect(canonical.receipt).not.toBe(canonical.id);
    expect(other.receipt).not.toBe(canonical.receipt);
  });

  it('should hash a receipt to the SHA-256 hex the server stores', async () => {
    const { receipt } = await deriveGreetingSecrets(CODE, TEST_KDF);

    expect(await hashOpenReceipt(receipt)).toBe(await sha256Hex(receipt));
  });
});

describe('encryptGreeting / decryptGreeting', () => {
  it('should decrypt what it encrypted with the same code', async () => {
    const { key } = await deriveGreetingSecrets(CODE, TEST_KDF);
    const payload = await encryptGreeting(PLAINTEXT, key);

    expect(await decryptGreeting(payload, key)).toBe(PLAINTEXT);
  });

  it('should not expose the plaintext and should use a fresh IV per encryption', async () => {
    const { key } = await deriveGreetingSecrets(CODE, TEST_KDF);
    const first = await encryptGreeting(PLAINTEXT, key);
    const second = await encryptGreeting(PLAINTEXT, key);

    expect(JSON.stringify(first)).not.toContain('Virginia');
    expect(second.iv).not.toBe(first.iv);
    expect(second.data).not.toBe(first.data);
  });

  it('should reject decryption with a key from another code', async () => {
    const { key } = await deriveGreetingSecrets(CODE, TEST_KDF);
    const { key: wrongKey } = await deriveGreetingSecrets('otro-codigo-que-no-es', TEST_KDF);
    const payload = await encryptGreeting(PLAINTEXT, key);

    await expect(decryptGreeting(payload, wrongKey)).rejects.toThrow();
  });

  it('should reject a tampered ciphertext', async () => {
    const { key } = await deriveGreetingSecrets(CODE, TEST_KDF);
    const payload = await encryptGreeting(PLAINTEXT, key);
    const flippedFirstChar = payload.data.startsWith('A') ? 'B' : 'A';
    const tampered = { ...payload, data: `${flippedFirstChar}${payload.data.slice(1)}` };

    await expect(decryptGreeting(tampered, key)).rejects.toThrow();
  });
});
