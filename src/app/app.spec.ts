import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { realTranslations } from '@shared/testing/transloco-testing';

import { AppComponent } from './app';

describe('AppComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('should show the rootdevs link on every page', async () => {
    TestBed.configureTestingModule({
      imports: [realTranslations()],
      providers: [provideRouter([])],
    });
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();

    const link = (fixture.nativeElement as HTMLElement).querySelector('a');

    expect(link?.getAttribute('href')).toBe('https://rootdevs.es');
  });

  it('should offer the language menu on every page', async () => {
    TestBed.configureTestingModule({
      imports: [realTranslations()],
      providers: [provideRouter([])],
    });
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('app-language-menu')
    ).not.toBeNull();
  });
});
