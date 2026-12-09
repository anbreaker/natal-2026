import { inject, Injectable } from '@angular/core';

import { GREETING_FILE_EXTENSION, GREETINGS_DIR } from '@features/access/const/access.const';
import { GREETING_KDF_PARAMS } from '@features/access/const/greeting-kdf.token';
import type { EncryptedGreeting } from '@features/access/models/encrypted-greeting.model';
import {
  decryptGreeting,
  deriveGreetingSecrets,
  normalizeCode,
} from '@features/access/utils/greeting-crypto';
import type { GreetingData } from '@features/greeting/models/greeting.model';

/** Fetches and decrypts the greeting a code opens from the static host. */
@Injectable({ providedIn: 'root' })
export class GreetingVaultService {
  private readonly kdf = inject(GREETING_KDF_PARAMS);

  /**
   * Resolves to null for every failure (missing file, SPA fallback page, wrong key, tampered
   * data): telling them apart would only help someone probing codes.
   */
  async open(code: string): Promise<GreetingData | null> {
    if (!normalizeCode(code)) return null;

    try {
      const { id, key } = await deriveGreetingSecrets(code, this.kdf);
      const response = await fetch(`/${GREETINGS_DIR}/${id}${GREETING_FILE_EXTENSION}`);
      if (!response.ok) return null;

      const payload = (await response.json()) as EncryptedGreeting;

      return JSON.parse(await decryptGreeting(payload, key)) as GreetingData;
    } catch {
      return null;
    }
  }
}
