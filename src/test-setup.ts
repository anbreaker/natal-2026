import { webcrypto } from 'node:crypto';
import { getTestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';

// jsdom's `crypto` has no `subtle`; Node's WebCrypto is the same standard API browsers ship.
Object.defineProperty(globalThis, 'crypto', { configurable: true, value: webcrypto });

getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
