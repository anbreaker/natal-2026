import { SUPPORTED_LANGS } from '@core/const/lang.const';
import type { GreetingData } from '@features/greeting/models/greeting.model';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const hasEveryLang = (value: unknown): boolean =>
  isRecord(value) && SUPPORTED_LANGS.every((lang) => typeof value[lang] === 'string');

/**
 * Guards data that did not come from a decrypted file, such as a session entry left by an
 * older version of the app, so the greeting page never renders a half-built greeting.
 */
export function isGreetingData(value: unknown): value is GreetingData {
  if (!isRecord(value) || typeof value['messageKey'] !== 'string') return false;

  const { messages, signature, titles, videoUrl } = value;

  return (
    hasEveryLang(messages) &&
    (titles === undefined || hasEveryLang(titles)) &&
    (signature === undefined || typeof signature === 'string') &&
    (videoUrl === undefined || typeof videoUrl === 'string')
  );
}
