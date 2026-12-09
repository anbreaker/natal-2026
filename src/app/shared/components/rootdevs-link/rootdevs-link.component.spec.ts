import { TestBed } from '@angular/core/testing';

import { realTranslations } from '@shared/testing/transloco-testing';

import { RootdevsLinkComponent } from './rootdevs-link.component';

describe('RootdevsLinkComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('should open rootdevs.es in a new window without opener or referrer', async () => {
    TestBed.configureTestingModule({ imports: [realTranslations()] });
    const fixture = TestBed.createComponent(RootdevsLinkComponent);
    await fixture.whenStable();

    const link = (fixture.nativeElement as HTMLElement).querySelector('a');

    expect(link?.getAttribute('href')).toBe('https://rootdevs.es');
    expect(link?.getAttribute('target')).toBe('_blank');
    expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link?.getAttribute('aria-label')).toBe('rootdevs.es, se abre en una ventana nueva');
    expect(link?.querySelector('img')?.getAttribute('alt')).toBe('');
  });
});
