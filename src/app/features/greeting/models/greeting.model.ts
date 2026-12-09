import type { SupportedLang } from '@core/const/lang.const';

/** Decrypted greeting: same shape as natal-2025 so its content can be reused. */
export interface GreetingData {
  /** Transloco key of the heading shown above the personal message. */
  messageKey: string;
  messages: Record<SupportedLang, string>;
  videoUrl?: string;
}
