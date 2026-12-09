import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { LANG_LABELS, SUPPORTED_LANGS, type SupportedLang } from '@core/const/lang.const';
import { LanguageStore } from '@core/store/language.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective],
  selector: 'app-language-menu',
  styleUrl: './language-menu.component.css',
  templateUrl: './language-menu.component.html',
  host: {
    '(document:click)': 'closeWhenOutside($event)',
    '(document:keydown.escape)': 'closeFromKeyboard()',
  },
})
export class LanguageMenuComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly languageStore = inject(LanguageStore);
  private readonly menuButton = viewChild.required<ElementRef<HTMLButtonElement>>('menuButton');

  protected readonly currentLang = this.languageStore.currentLang;
  protected readonly isOpen = signal(false);
  protected readonly labels = LANG_LABELS;
  protected readonly langs = SUPPORTED_LANGS;

  protected toggle(): void {
    this.isOpen.update((isOpen) => !isOpen);
  }

  protected select(lang: SupportedLang): void {
    this.languageStore.setLang(lang);
    this.isOpen.set(false);
  }

  protected closeWhenOutside(event: MouseEvent): void {
    if (event.target instanceof Node && this.host.nativeElement.contains(event.target)) return;

    this.isOpen.set(false);
  }

  /** Escape hands focus back to the menu button, so keyboard users stay where they were. */
  protected closeFromKeyboard(): void {
    if (!this.isOpen()) return;

    this.isOpen.set(false);
    this.menuButton().nativeElement.focus();
  }
}
