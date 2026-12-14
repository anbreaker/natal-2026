import { InjectionToken } from '@angular/core';

import { environment } from '@environments/environment';

import { GREETING_OPEN_REPORT_PATH } from './access.const';

/** Where successful opens are reported; null turns reporting off (dev server, specs). */
export const GREETING_OPEN_REPORT_URL = new InjectionToken<string | null>(
  'GREETING_OPEN_REPORT_URL',
  { factory: (): string | null => (environment.production ? GREETING_OPEN_REPORT_PATH : null) }
);
