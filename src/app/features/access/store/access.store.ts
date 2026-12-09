import { computed, inject, Injectable, signal } from '@angular/core';

import {
  ACCESS_SESSION_KEY,
  ACCESS_STATUS,
  type AccessStatus,
} from '@features/access/const/access.const';
import { GreetingVaultService } from '@features/access/services/greeting-vault.service';
import type { GreetingData } from '@features/greeting/models/greeting.model';
import { isGreetingData } from '@features/greeting/utils/is-greeting-data';

// sessionStorage is per tab and cleared when it closes: a reload keeps the greeting open
// without leaving the decrypted text behind for good.
function readStoredGreeting(): GreetingData | null {
  try {
    const stored = sessionStorage.getItem(ACCESS_SESSION_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : null;

    return isGreetingData(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredGreeting(greeting: GreetingData | null): void {
  try {
    if (greeting) sessionStorage.setItem(ACCESS_SESSION_KEY, JSON.stringify(greeting));
    else sessionStorage.removeItem(ACCESS_SESSION_KEY);
  } catch {
    // Storage can be unavailable (private mode); the greeting then lasts until the next reload.
  }
}

@Injectable({ providedIn: 'root' })
export class AccessStore {
  private readonly vault = inject(GreetingVaultService);

  private readonly _greeting = signal<GreetingData | null>(readStoredGreeting());
  private readonly _status = signal<AccessStatus>(ACCESS_STATUS.idle);

  readonly greeting = this._greeting.asReadonly();
  readonly isUnlocked = computed(() => this._greeting() !== null);
  readonly status = this._status.asReadonly();

  async unlock(code: string): Promise<boolean> {
    this._status.set(ACCESS_STATUS.unlocking);
    const greeting = await this.vault.open(code);

    this._greeting.set(greeting);
    this._status.set(greeting ? ACCESS_STATUS.idle : ACCESS_STATUS.invalid);
    writeStoredGreeting(greeting);

    return greeting !== null;
  }

  lock(): void {
    this._greeting.set(null);
    this._status.set(ACCESS_STATUS.idle);
    writeStoredGreeting(null);
  }
}
