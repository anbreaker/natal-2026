import { TestBed } from '@angular/core/testing';

import { realTranslations } from '@shared/testing/transloco-testing';

import { HomePageComponent } from './home.page';

describe('HomePageComponent', () => {
  it('should show the translated greeting title in the default language', async () => {
    await TestBed.configureTestingModule({
      imports: [HomePageComponent, realTranslations()],
    }).compileComponents();

    const fixture = TestBed.createComponent(HomePageComponent);
    await fixture.whenStable();

    const title = (fixture.nativeElement as HTMLElement).querySelector('h1');
    expect(title?.textContent?.trim()).toBe('Feliz Navidad 2026');
  });
});
