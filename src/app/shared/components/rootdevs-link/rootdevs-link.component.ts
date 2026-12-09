import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { ROOTDEVS_URL } from '@core/const/links.const';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective],
  selector: 'app-rootdevs-link',
  styleUrl: './rootdevs-link.component.css',
  templateUrl: './rootdevs-link.component.html',
})
export class RootdevsLinkComponent {
  protected readonly url = ROOTDEVS_URL;
}
