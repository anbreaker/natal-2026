import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { ROUTE_PATHS } from '@core/const/routes.const';
import { CodeFormComponent } from '@features/access/components/code-form/code-form.component';
import { AccessStore } from '@features/access/store/access.store';
import { ChristmasSceneComponent } from '@features/scene/components/christmas-scene/christmas-scene.component';
import { LIGHT_UP_MS } from '@features/scene/const/scene-timing.token';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChristmasSceneComponent, CodeFormComponent, TranslocoDirective],
  selector: 'app-access-page',
  styleUrl: './access.page.css',
  templateUrl: './access.page.html',
})
export class AccessPageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly lightUpMs = inject(LIGHT_UP_MS);
  private readonly router = inject(Router);
  protected readonly store = inject(AccessStore);

  protected readonly isLit = signal(false);

  protected async openGreeting(code: string): Promise<void> {
    if (!(await this.store.unlock(code))) return;

    this.isLit.set(true);
    if (await this.waitForLightUp()) await this.router.navigate(['/', ROUTE_PATHS.greeting]);
  }

  /** Resolves false if the visitor leaves the page first, so nothing navigates afterwards. */
  private waitForLightUp(): Promise<boolean> {
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(true), this.lightUpMs);
      this.destroyRef.onDestroy(() => {
        clearTimeout(timer);
        resolve(false);
      });
    });
  }
}
