import { firstValueFrom } from 'rxjs';
import { ApplicationRef, inject, Injectable, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

import {
  DEFAULT_LANG,
  LANG_STORAGE_KEY,
  SUPPORTED_LANGS,
  SupportedLang,
} from '@core/const/lang.const';
import { prefersReducedMotion } from '@shared/utils/motion';

/** Marks a language crossfade so `view-transitions.css` can time it apart from page changes. */
const LANGUAGE_TRANSITION_CLASS = 'is-switching-language';

function isSupportedLang(value: string | null): value is SupportedLang {
  return SUPPORTED_LANGS.some((lang) => lang === value);
}

function readStoredLang(): string | null {
  try {
    return localStorage.getItem(LANG_STORAGE_KEY);
  } catch {
    return null;
  }
}

function resolveInitialLang(): SupportedLang {
  const stored = readStoredLang();
  if (isSupportedLang(stored)) return stored;

  const browserLang = navigator.language.slice(0, 2);
  if (isSupportedLang(browserLang)) return browserLang;

  return DEFAULT_LANG;
}

@Injectable({ providedIn: 'root' })
export class LanguageStore {
  private readonly appRef = inject(ApplicationRef);
  private readonly transloco = inject(TranslocoService);

  private readonly _currentLang = signal<SupportedLang>(resolveInitialLang());

  readonly currentLang = this._currentLang.asReadonly();
  readonly supportedLangs = SUPPORTED_LANGS;

  constructor() {
    this.applyLang(this._currentLang());
  }

  setLang(lang: SupportedLang): void {
    if (typeof document.startViewTransition !== 'function' || prefersReducedMotion()) {
      this.switchTo(lang);
    } else {
      // The ready promise rejects when the browser skips the transition (hidden tab); the language
      // still changes, so there is nothing to report.
      const root = document.documentElement;
      root.classList.add(LANGUAGE_TRANSITION_CLASS);
      const transition = document.startViewTransition(() => this.switchWithCrossfade(lang));
      transition.ready.catch(() => undefined);
      void transition.finished.finally(() => root.classList.remove(LANGUAGE_TRANSITION_CLASS));
    }

    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Storage can be unavailable (private mode); the choice then lasts for the session only.
    }
  }

  /**
   * Loads the dictionary first and renders before resolving, so the transition's "new" snapshot
   * already shows the new language instead of the old text or empty keys.
   */
  private async switchWithCrossfade(lang: SupportedLang): Promise<void> {
    try {
      await firstValueFrom(this.transloco.load(lang));
    } catch {
      // Transloco falls back to the default language on its own; switching still goes ahead.
    }
    this.switchTo(lang);
    this.appRef.tick();
  }

  private switchTo(lang: SupportedLang): void {
    this._currentLang.set(lang);
    this.applyLang(lang);
  }

  private applyLang(lang: SupportedLang): void {
    this.transloco.setActiveLang(lang);
    document.documentElement.lang = lang;
  }
}
