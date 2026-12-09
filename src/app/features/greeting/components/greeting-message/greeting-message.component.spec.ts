import { TestBed } from '@angular/core/testing';

import { LanguageStore } from '@core/store/language.store';
import type { GreetingData } from '@features/greeting/models/greeting.model';
import { realTranslations } from '@shared/testing/transloco-testing';

import { GreetingMessageComponent } from './greeting-message.component';

const GREETING: GreetingData = {
  messageKey: 'greeting.defaultTitle',
  messages: { en: 'Hi', es: 'Hola', pt: 'Olá' },
};

const renderTitle = async (greeting: GreetingData, lang: 'en' | 'es' | 'pt'): Promise<string> => {
  TestBed.configureTestingModule({ imports: [realTranslations()] });
  TestBed.inject(LanguageStore).setLang(lang);
  const fixture = TestBed.createComponent(GreetingMessageComponent);
  fixture.componentRef.setInput('greeting', greeting);
  await fixture.whenStable();

  return (fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent?.trim() ?? '';
};

describe('GreetingMessageComponent', () => {
  afterEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('should show the personal title in the active language', async () => {
    const personal: GreetingData = {
      ...GREETING,
      titles: { en: 'Merry Christmas, Ana', es: 'Feliz Navidad, Ana', pt: 'Feliz Natal, Ana' },
    };

    expect(await renderTitle(personal, 'pt')).toBe('Feliz Natal, Ana');
  });

  it('should fall back to the shared title when the greeting has none', async () => {
    expect(await renderTitle(GREETING, 'es')).toBe('Feliz Navidad');
  });
});
