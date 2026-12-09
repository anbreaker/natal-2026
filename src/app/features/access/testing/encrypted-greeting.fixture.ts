import { Provider } from '@angular/core';

import { GREETING_FILE_EXTENSION, GREETINGS_DIR } from '@features/access/const/access.const';
import { GREETING_KDF_PARAMS } from '@features/access/const/greeting-kdf.token';
import type { KdfParams } from '@features/access/models/encrypted-greeting.model';
import { deriveGreetingSecrets, encryptGreeting } from '@features/access/utils/greeting-crypto';
import type { GreetingData } from '@features/greeting/models/greeting.model';

import type { Mock } from 'vitest';

/** Few iterations keep specs fast; the crypto itself is the production code. */
export const TEST_GREETING_KDF: KdfParams = { iterations: 1000, salt: 'dGVzdC1zYWx0LTEyMzQ1Ng==' };

export const TEST_CODE = 'reno-faro-canela-siete-luna';

export const TEST_GREETING: GreetingData = {
  messageKey: 'greeting.defaultTitle',
  messages: {
    en: 'Hi Ana, merry Christmas',
    es: 'Hola Ana, feliz Navidad',
    pt: 'Olá Ana, feliz Natal',
  },
};

export const provideTestGreetingKdf = (): Provider => ({
  provide: GREETING_KDF_PARAMS,
  useValue: TEST_GREETING_KDF,
});

export const greetingUrlFor = async (code: string): Promise<string> => {
  const { id } = await deriveGreetingSecrets(code, TEST_GREETING_KDF);

  return `/${GREETINGS_DIR}/${id}${GREETING_FILE_EXTENSION}`;
};

/** Stubs `fetch` with a static host that only holds the given greetings; anything else is 404. */
export const stubGreetingHost = async (
  greetings: Record<string, GreetingData> = { [TEST_CODE]: TEST_GREETING }
): Promise<Mock> => {
  const files = new Map<string, string>();
  for (const [code, greeting] of Object.entries(greetings)) {
    const { key } = await deriveGreetingSecrets(code, TEST_GREETING_KDF);
    const payload = await encryptGreeting(JSON.stringify(greeting), key);
    files.set(await greetingUrlFor(code), JSON.stringify(payload));
  }

  const fetchMock = vi.fn(async (url: string) => {
    const body = files.get(url);

    return body === undefined ? new Response('', { status: 404 }) : new Response(body);
  });
  vi.stubGlobal('fetch', fetchMock);

  return fetchMock;
};
