import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { LanguageStore } from '@core/store/language.store';
import type { GreetingData } from '@features/greeting/models/greeting.model';
import { RootdevsLinkComponent } from '@shared/components/rootdevs-link/rootdevs-link.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RootdevsLinkComponent, TranslocoDirective],
  selector: 'app-greeting-message',
  styleUrl: './greeting-message.component.css',
  templateUrl: './greeting-message.component.html',
})
export class GreetingMessageComponent {
  private readonly languageStore = inject(LanguageStore);

  readonly greeting = input.required<GreetingData>();

  protected readonly message = computed(
    () => this.greeting().messages[this.languageStore.currentLang()]
  );

  protected readonly personalTitle = computed(
    () => this.greeting().titles?.[this.languageStore.currentLang()] ?? null
  );
}
