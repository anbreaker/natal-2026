import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LANG_STORAGE_KEY } from '@core/const/lang.const';
import { LanguageStore } from '@core/store/language.store';
import { realTranslations } from '@shared/testing/transloco-testing';

import { LanguageMenuComponent } from './language-menu.component';

const renderMenu = async (): Promise<ComponentFixture<LanguageMenuComponent>> => {
  localStorage.setItem(LANG_STORAGE_KEY, 'es');
  TestBed.configureTestingModule({ imports: [realTranslations()] });
  const fixture = TestBed.createComponent(LanguageMenuComponent);
  document.body.appendChild(fixture.nativeElement as HTMLElement);
  await fixture.whenStable();

  return fixture;
};

const toggleOf = (fixture: ComponentFixture<LanguageMenuComponent>): HTMLButtonElement =>
  (fixture.nativeElement as HTMLElement).querySelector(
    '.language-menu__toggle'
  ) as HTMLButtonElement;

const optionFor = (
  fixture: ComponentFixture<LanguageMenuComponent>,
  lang: string
): HTMLButtonElement =>
  (fixture.nativeElement as HTMLElement).querySelector(
    `button[lang="${lang}"]`
  ) as HTMLButtonElement;

describe('LanguageMenuComponent', () => {
  afterEach(() => {
    localStorage.clear();
    document.body.innerHTML = '';
    TestBed.resetTestingModule();
  });

  it('should offer every language and mark the active one', async () => {
    const fixture = await renderMenu();

    expect(optionFor(fixture, 'es').getAttribute('aria-label')).toBe('Español');
    expect(optionFor(fixture, 'en').getAttribute('aria-label')).toBe('English');
    expect(optionFor(fixture, 'pt').getAttribute('aria-label')).toBe('Português');
    expect(optionFor(fixture, 'es').getAttribute('aria-current')).toBe('true');
    expect(optionFor(fixture, 'en').hasAttribute('aria-current')).toBe(false);
  });

  it('should open and close from the menu button', async () => {
    const fixture = await renderMenu();
    const toggle = toggleOf(fixture);

    expect(toggle.getAttribute('aria-label')).toBe('Cambiar idioma');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('should switch the language and close the menu', async () => {
    const fixture = await renderMenu();
    toggleOf(fixture).click();
    await fixture.whenStable();

    optionFor(fixture, 'en').click();
    await fixture.whenStable();

    expect(TestBed.inject(LanguageStore).currentLang()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem(LANG_STORAGE_KEY)).toBe('en');
    expect(optionFor(fixture, 'en').getAttribute('aria-current')).toBe('true');
    expect(toggleOf(fixture).getAttribute('aria-expanded')).toBe('false');
  });

  it('should close with Escape and give focus back to the menu button', async () => {
    const fixture = await renderMenu();
    const toggle = toggleOf(fixture);
    toggle.click();
    await fixture.whenStable();

    document.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }));
    await fixture.whenStable();

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
  });

  it('should close when the visitor clicks elsewhere', async () => {
    const fixture = await renderMenu();
    toggleOf(fixture).click();
    await fixture.whenStable();

    document.body.click();
    await fixture.whenStable();

    expect(toggleOf(fixture).getAttribute('aria-expanded')).toBe('false');
  });

  it('should crossfade the page when the language changes', async () => {
    const startViewTransition = vi.fn((update: () => Promise<void>) => {
      const updateCallbackDone = update();

      return { finished: updateCallbackDone, ready: updateCallbackDone, updateCallbackDone };
    });
    Object.assign(document, { startViewTransition });
    const fixture = await renderMenu();

    optionFor(fixture, 'pt').click();
    await vi.waitFor(() => expect(document.documentElement.lang).toBe('pt'));

    expect(startViewTransition).toHaveBeenCalledTimes(1);
    await vi.waitFor(() =>
      expect(document.documentElement.classList.contains('is-switching-language')).toBe(false)
    );
    expect(TestBed.inject(LanguageStore).currentLang()).toBe('pt');
    Reflect.deleteProperty(document, 'startViewTransition');
  });
});
