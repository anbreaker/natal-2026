import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { SCENE_LANDSCAPE_QUERY, SCENE_LAYERS } from '@features/scene/const/scene.const';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-christmas-scene',
  styleUrl: './christmas-scene.component.css',
  templateUrl: './christmas-scene.component.html',
})
export class ChristmasSceneComponent {
  readonly lit = input(false);

  protected readonly landscapeQuery = SCENE_LANDSCAPE_QUERY;
  protected readonly layers = SCENE_LAYERS;
}
