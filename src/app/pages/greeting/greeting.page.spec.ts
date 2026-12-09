import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { LanguageStore } from '@core/store/language.store';
import { ACCESS_SESSION_KEY } from '@features/access/const/access.const';
import { TEST_GREETING } from '@features/access/testing/encrypted-greeting.fixture';
import { realTranslations } from '@shared/testing/transloco-testing';

import { routes } from '../../app.routes';

const openGreeting = async (): Promise<RouterTestingHarness> => {
  sessionStorage.setItem(ACCESS_SESSION_KEY, JSON.stringify(TEST_GREETING));
  TestBed.configureTestingModule({
    imports: [realTranslations()],
    providers: [provideRouter(routes)],
  });
  const harness = await RouterTestingHarness.create('/greeting');
  await harness.fixture.whenStable();

  return harness;
};

describe('GreetingPageComponent', () => {
  afterEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('should show the heading and the message in the active language', async () => {
    const harness = await openGreeting();
    TestBed.inject(LanguageStore).setLang('en');
    await harness.fixture.whenStable();

    const view = harness.routeNativeElement as HTMLElement;
    expect(view.querySelector('h1')?.textContent?.trim()).toBe('Merry Christmas');
    expect(view.textContent).toContain(TEST_GREETING.messages.en);
  });

  it('should offer to turn the lights off', async () => {
    const harness = await openGreeting();
    TestBed.inject(LanguageStore).setLang('es');
    await harness.fixture.whenStable();

    const view = harness.routeNativeElement as HTMLElement;
    expect(view.querySelector('button')?.textContent?.trim()).toBe('Apagar las luces');
    expect(view.querySelector('.greeting-page__kicker')?.textContent?.trim()).toBe(
      'Nochebuena 2026'
    );
  });

  it('should close the greeting and go back to the code form', async () => {
    const harness = await openGreeting();

    (harness.routeNativeElement?.querySelector('button') as HTMLButtonElement).click();
    await vi.waitFor(async () => {
      await harness.fixture.whenStable();
      expect(harness.routeNativeElement?.querySelector('form')).not.toBeNull();
    });

    expect(sessionStorage.getItem(ACCESS_SESSION_KEY)).toBeNull();
  });
});
