import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { ACCESS_STATUS, type AccessStatus } from '@features/access/const/access.const';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective],
  selector: 'app-code-form',
  styleUrl: './code-form.component.css',
  templateUrl: './code-form.component.html',
})
export class CodeFormComponent {
  readonly status = input.required<AccessStatus>();

  readonly codeSubmitted = output<string>();

  protected readonly isInvalid = computed(() => this.status() === ACCESS_STATUS.invalid);
  protected readonly isUnlocking = computed(() => this.status() === ACCESS_STATUS.unlocking);
  /** Set by our own check: the form opts out of the browser's bubble so only one message shows. */
  protected readonly isEmpty = signal(false);

  protected submit(event: SubmitEvent, code: string): void {
    event.preventDefault();
    if (this.isUnlocking()) return;

    this.isEmpty.set(!code.trim());
    if (!this.isEmpty()) this.codeSubmitted.emit(code);
  }
}
