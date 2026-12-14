// Also loaded by `scripts/encrypt-greetings.ts` on plain Node: keep it free of value imports.
import type { KdfParams } from '../models/encrypted-greeting.model';

/**
 * 600k iterations follows the OWASP PBKDF2-SHA-256 guidance (~70 ms on an M1 Pro). Changing any
 * value invalidates every published greeting: re-run `npm run greetings:encrypt` afterwards.
 */
export const GREETING_KDF = {
  iterations: 600_000,
  salt: 's5NAay36o8Lf0v9yRXPLwQ==',
} as const satisfies KdfParams;

/** Folder under `public/` holding the encrypted greetings, served at `/${GREETINGS_DIR}`. */
export const GREETINGS_DIR = 'assets/greetings';

export const GREETING_FILE_EXTENSION = '.json';

/** Served by `api/greeting-opened.ts`, which counts each greeting opened with its code. */
export const GREETING_OPEN_REPORT_PATH = '/api/greeting-opened';

/**
 * Code of the general greeting, opened by the "no code" link. It is public on purpose: it only
 * opens that greeting, and every personal greeting keeps its own key.
 */
export const PUBLIC_GREETING_CODE = 'feliz-navidad-para-todos-vosotros';

export const ACCESS_SESSION_KEY = 'natal-2026:greeting';

export const ACCESS_STATUS = {
  idle: 'idle',
  invalid: 'invalid',
  unlocking: 'unlocking',
} as const;

export type AccessStatus = (typeof ACCESS_STATUS)[keyof typeof ACCESS_STATUS];
