import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';

import { ACCESS_SESSION_KEY } from '@features/access/const/access.const';
import { TEST_GREETING } from '@features/access/testing/encrypted-greeting.fixture';

import { greetingGuard } from './greeting.guard';

const runGuard = (): ReturnType<typeof greetingGuard> =>
  TestBed.runInInjectionContext(() => greetingGuard({} as never, {} as never));

describe('greetingGuard', () => {
  afterEach(() => {
    sessionStorage.clear();
    TestBed.resetTestingModule();
  });

  it('should send a visitor without an opened greeting back to the code form', () => {
    const result = runGuard();

    expect(result).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/');
  });

  it('should let a visitor with an opened greeting in', () => {
    sessionStorage.setItem(ACCESS_SESSION_KEY, JSON.stringify(TEST_GREETING));

    expect(runGuard()).toBe(true);
  });
});
