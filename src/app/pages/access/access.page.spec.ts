import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { LANG_STORAGE_KEY } from '@core/const/lang.const';
import {
  provideTestGreetingKdf,
  stubGreetingHost,
  TEST_CODE,
  TEST_GREETING,
} from '@features/access/testing/encrypted-greeting.fixture';
import { realTranslations } from '@shared/testing/transloco-testing';

import { routes } from '../../app.routes';

const openApp = async (url = '/'): Promise<RouterTestingHarness> => {
  // jsdom reports an en-US browser; pin the saved preference so assertions use Spanish.
  localStorage.setItem(LANG_STORAGE_KEY, 'es');
  TestBed.configureTestingModule({
    imports: [realTranslations()],
    providers: [provideRouter(routes), provideTestGreetingKdf()],
  });
  const harness = await RouterTestingHarness.create(url);
  await harness.fixture.whenStable();

  return harness;
};

const submitCode = async (harness: RouterTestingHarness, code: string): Promise<void> => {
  const view = harness.routeNativeElement as HTMLElement;
  const input = view.querySelector('input') as HTMLInputElement;
  input.value = code;
  input.dispatchEvent(new Event('input'));
  (view.querySelector('form') as HTMLFormElement).requestSubmit();
  // Unlocking awaits real crypto, then the router lazy-loads the next page.
  await vi.waitFor(async () => {
    await harness.fixture.whenStable();
    expect(harness.routeNativeElement?.querySelector('[data-testid="unlocking"]')).toBeNull();
  });
  await harness.fixture.whenStable();
};

describe('AccessPageComponent', () => {
  afterEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    vi.unstubAllGlobals();
    TestBed.resetTestingModule();
  });

  it('should open the personal greeting with a valid code', async () => {
    await stubGreetingHost();
    const harness = await openApp();

    await submitCode(harness, TEST_CODE);

    await vi.waitFor(() =>
      expect(harness.routeNativeElement?.textContent).toContain(TEST_GREETING.messages.es)
    );
  });

  it('should tell the visitor the code is not valid and stay on the form', async () => {
    await stubGreetingHost();
    const harness = await openApp();

    await submitCode(harness, 'codigo-que-no-existe-para-nadie');

    const alert = harness.routeNativeElement?.querySelector('[role="alert"]');
    expect(alert?.textContent?.trim()).toBe(
      'Ese código no abre ningún saludo. Revísalo e inténtalo de nuevo.'
    );
    expect(harness.routeNativeElement?.querySelector('form')).not.toBeNull();
  });

  it('should keep the greeting closed to visitors without a code', async () => {
    const harness = await openApp('/greeting');

    expect(harness.routeNativeElement?.querySelector('form')).not.toBeNull();
  });
});
