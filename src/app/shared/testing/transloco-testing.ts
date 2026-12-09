import { ModuleWithProviders } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { DEFAULT_LANG, SUPPORTED_LANGS } from '@core/const/lang.const';

import en from '../../../../public/assets/i18n/en.json';
import es from '../../../../public/assets/i18n/es.json';
import pt from '../../../../public/assets/i18n/pt.json';

/** Transloco for specs, loaded with the real translation files so missing keys fail the tests. */
export const realTranslations = (): ModuleWithProviders<TranslocoTestingModule> =>
  TranslocoTestingModule.forRoot({
    langs: { en, es, pt },
    translocoConfig: {
      availableLangs: [...SUPPORTED_LANGS],
      defaultLang: DEFAULT_LANG,
      reRenderOnLangChange: true,
    },
  });
