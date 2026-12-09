import { InjectionToken } from '@angular/core';

import type { KdfParams } from '@features/access/models/encrypted-greeting.model';

import { GREETING_KDF } from './access.const';

/** Lets specs run the real crypto with few iterations; the app always uses GREETING_KDF. */
export const GREETING_KDF_PARAMS = new InjectionToken<KdfParams>('GREETING_KDF_PARAMS', {
  factory: (): KdfParams => GREETING_KDF,
});
