import { TestBed } from '@angular/core/testing';

import { ChristmasSceneComponent } from './christmas-scene.component';

const renderScene = (lit: boolean): HTMLElement => {
  const fixture = TestBed.createComponent(ChristmasSceneComponent);
  fixture.componentRef.setInput('lit', lit);
  fixture.detectChanges();

  return fixture.nativeElement as HTMLElement;
};

describe('ChristmasSceneComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('should show the portrait room by default and the landscape room on landscape screens', () => {
    const scene = renderScene(false);
    const [offLayer] = Array.from(scene.querySelectorAll('picture'));
    const landscapeSource = offLayer.querySelector('source[media="(orientation: landscape)"]');

    expect(offLayer.querySelector('img')?.getAttribute('src')).toBe(
      'assets/images/scene/living-room-portrait-lights-off.webp'
    );
    expect(landscapeSource?.getAttribute('srcset')).toBe(
      'assets/images/scene/living-room-landscape-lights-off.avif'
    );
  });

  it('should layer the lit room over the dark one', () => {
    const images = Array.from(renderScene(false).querySelectorAll('img'));

    expect(images.map((image) => image.getAttribute('src'))).toEqual([
      'assets/images/scene/living-room-portrait-lights-off.webp',
      'assets/images/scene/living-room-portrait-lights-on.webp',
      'assets/images/scene/living-room-portrait-lights-on.webp',
    ]);
  });

  it('should switch the lights on only when lit', () => {
    expect(renderScene(false).querySelector('.christmas-scene--lit')).toBeNull();
    expect(renderScene(true).querySelector('.christmas-scene--lit')).not.toBeNull();
  });

  it('should be decorative for assistive technology', () => {
    const scene = renderScene(false).querySelector('.christmas-scene');

    expect(scene?.getAttribute('aria-hidden')).toBe('true');
  });
});
