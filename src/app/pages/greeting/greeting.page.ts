import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { ROUTE_PATHS } from '@core/const/routes.const';
import { AccessStore } from '@features/access/store/access.store';
import { GreetingMessageComponent } from '@features/greeting/components/greeting-message/greeting-message.component';
import { BOKEH_PHOTO, SCENE_LANDSCAPE_QUERY } from '@features/scene/const/scene.const';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [GreetingMessageComponent, TranslocoDirective],
  selector: 'app-greeting-page',
  styleUrl: './greeting.page.css',
  templateUrl: './greeting.page.html',
})
export class GreetingPageComponent {
  private readonly router = inject(Router);
  protected readonly store = inject(AccessStore);

  protected readonly bokeh = BOKEH_PHOTO;
  protected readonly landscapeQuery = SCENE_LANDSCAPE_QUERY;

  protected async close(): Promise<void> {
    this.store.lock();
    await this.router.navigate(['/', ROUTE_PATHS.root]);
  }
}
