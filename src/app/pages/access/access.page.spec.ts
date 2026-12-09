import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { LANG_STORAGE_KEY } from '@core/const/lang.const';
import { PUBLIC_GREETING_CODE } from '@features/access/const/access.const';
import {
  provideTestGreetingKdf,
  stubGreetingHost,
  TEST_CODE,
  TEST_GREETING,
} from '@features/access/testing/encrypted-greeting.fixture';
import { LIGHT_UP_MS } from '@features/scene/const/scene-timing.token';
import { realTranslations } from '@shared/testing/transloco-testing';

import { routes } from '../../app.routes';

interface OpenAppOptions {
  /** Light-up wait in ms; `null` keeps the app's own value. */
  lightUpMs?: number | null;
  url?: string;
}

const openApp = async ({
  lightUpMs = 0,
  url = '/',
}: OpenAppOptions = {}): Promise<RouterTestingHarness> => {
  // jsdom reports an en-US browser; pin the saved preference so assertions use Spanish.
  localStorage.setItem(LANG_STORAGE_KEY, 'es');
  TestBed.configureTestingModule({
    imports: [realTranslations()],
    providers: [
      provideRouter(routes),
      provideTestGreetingKdf(),
      ...(lightUpMs === null ? [] : [{ provide: LIGHT_UP_MS, useValue: lightUpMs }]),
    ],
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

  it('should invite the visitor to light up the tree', async () => {
    const harness = await openApp();
    const view = harness.routeNativeElement as HTMLElement;

    expect(view.querySelector('h1')?.textContent?.trim()).toBe('Alguien ha preparado algo para ti');
    expect(view.querySelector('button[type="submit"]')?.textContent?.trim()).toBe(
      'Encender el árbol'
    );
    expect(view.querySelector('input')?.getAttribute('placeholder')).toBe(
      'Escribe aquí tu código secreto'
    );
  });

  it('should light up the tree before opening the greeting', async () => {
    await stubGreetingHost();
    const harness = await openApp({ lightUpMs: 60_000 });

    await submitCode(harness, TEST_CODE);

    const view = harness.routeNativeElement as HTMLElement;
    expect(view.querySelector('.christmas-scene--lit')).not.toBeNull();
    expect(view.querySelector('.access__content')?.hasAttribute('inert')).toBe(true);
    expect(view.textContent).not.toContain(TEST_GREETING.messages.es);
  });

  it('should open the greeting straight away when the visitor prefers reduced motion', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
    }));
    await stubGreetingHost();
    const harness = await openApp({ lightUpMs: null });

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

  it('should ask for the code in its own words, without the browser bubble, when it is empty', async () => {
    await stubGreetingHost();
    const harness = await openApp();

    await submitCode(harness, 'codigo-que-no-existe-para-nadie');
    await submitCode(harness, '   ');

    const view = harness.routeNativeElement as HTMLElement;
    const alerts = Array.from(view.querySelectorAll('[role="alert"]'));
    expect(view.querySelector('form')?.hasAttribute('novalidate')).toBe(true);
    expect(alerts.map((alert) => alert.textContent?.trim())).toEqual([
      'Escribe tu código para continuar.',
    ]);
  });

  it('should open the general greeting for visitors without a code', async () => {
    await stubGreetingHost({ [PUBLIC_GREETING_CODE]: TEST_GREETING });
    const harness = await openApp();
    const view = harness.routeNativeElement as HTMLElement;
    const noCodeButton = Array.from(view.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === '¿No tienes código? Ver la felicitación'
    );

    noCodeButton?.click();

    await vi.waitFor(async () => {
      await harness.fixture.whenStable();
      expect(harness.routeNativeElement?.textContent).toContain(TEST_GREETING.messages.es);
    });
  });

  it('should keep the greeting closed to visitors without a code', async () => {
    const harness = await openApp({ url: '/greeting' });

    expect(harness.routeNativeElement?.querySelector('form')).not.toBeNull();
  });
});
