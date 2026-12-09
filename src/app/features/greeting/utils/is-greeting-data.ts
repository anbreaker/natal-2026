import { SUPPORTED_LANGS } from '@core/const/lang.const';
import type { GreetingData } from '@features/greeting/models/greeting.model';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/**
 * Guards data that did not come from a decrypted file, such as a session entry left by an
 * older version of the app, so the greeting page never renders a half-built greeting.
 */
export function isGreetingData(value: unknown): value is GreetingData {
  if (!isRecord(value) || typeof value['messageKey'] !== 'string') return false;

  const { messages, videoUrl } = value;

  return (
    isRecord(messages) &&
    SUPPORTED_LANGS.every((lang) => typeof messages[lang] === 'string') &&
    (videoUrl === undefined || typeof videoUrl === 'string')
  );
}
