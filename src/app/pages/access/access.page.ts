import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { ROUTE_PATHS } from '@core/const/routes.const';
import { CodeFormComponent } from '@features/access/components/code-form/code-form.component';
import { AccessStore } from '@features/access/store/access.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeFormComponent, TranslocoDirective],
  selector: 'app-access-page',
  styleUrl: './access.page.css',
  templateUrl: './access.page.html',
})
export class AccessPageComponent {
  private readonly router = inject(Router);
  protected readonly store = inject(AccessStore);

  protected async openGreeting(code: string): Promise<void> {
    if (await this.store.unlock(code)) await this.router.navigate(['/', ROUTE_PATHS.greeting]);
  }
}
