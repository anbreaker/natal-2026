import { InjectionToken } from '@angular/core';

import { SCENE_LIGHT_UP_MS } from '@features/scene/const/scene.const';
import { prefersReducedMotion } from '@shared/utils/motion';

/** How long the access page waits for the tree to light up; nothing to wait for without motion. */
export const LIGHT_UP_MS = new InjectionToken<number>('LIGHT_UP_MS', {
  factory: (): number => (prefersReducedMotion() ? 0 : SCENE_LIGHT_UP_MS),
});
