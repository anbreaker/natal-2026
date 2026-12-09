import type { SupportedLang } from '@core/const/lang.const';

/** Decrypted greeting: same shape as natal-2025 so its content can be reused. */
export interface GreetingData {
  /** Transloco key of the heading shown above the personal message. */
  messageKey: string;
  messages: Record<SupportedLang, string>;
  /** Optional name signed under the message, next to the rootdevs link (not translated). */
  signature?: string;
  /** Optional personal heading (e.g. with the recipient's name); encrypted like the message. */
  titles?: Record<SupportedLang, string>;
  videoUrl?: string;
}
