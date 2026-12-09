import { TestBed } from '@angular/core/testing';

import { ACCESS_SESSION_KEY } from '@features/access/const/access.const';
import {
  greetingUrlFor,
  provideTestGreetingKdf,
  stubGreetingHost,
  TEST_CODE,
  TEST_GREETING,
} from '@features/access/testing/encrypted-greeting.fixture';

import { AccessStore } from './access.store';

const createStore = (): AccessStore => {
  TestBed.configureTestingModule({ providers: [provideTestGreetingKdf()] });

  return TestBed.inject(AccessStore);
};

describe('AccessStore', () => {
  afterEach(() => {
    sessionStorage.clear();
    vi.unstubAllGlobals();
    TestBed.resetTestingModule();
  });

  it('should open the greeting of a valid code and keep it for the tab session', async () => {
    const fetchMock = await stubGreetingHost();
    const store = createStore();

    const unlocked = await store.unlock(' Reno Faro Canela Siete Luna ');

    expect(unlocked).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(await greetingUrlFor(TEST_CODE));
    expect(store.greeting()).toEqual(TEST_GREETING);
    expect(store.status()).toBe('idle');
    expect(JSON.parse(sessionStorage.getItem(ACCESS_SESSION_KEY) ?? 'null')).toEqual(TEST_GREETING);
  });

  it('should report an invalid code when no greeting exists for it', async () => {
    await stubGreetingHost();
    const store = createStore();

    const unlocked = await store.unlock('codigo-que-no-existe-para-nadie');

    expect(unlocked).toBe(false);
    expect(store.greeting()).toBeNull();
    expect(store.status()).toBe('invalid');
    expect(sessionStorage.getItem(ACCESS_SESSION_KEY)).toBeNull();
  });

  it('should treat a file that does not decrypt like a missing one', async () => {
    const fetchMock = await stubGreetingHost();
    const store = createStore();
    fetchMock.mockResolvedValue(
      new Response('{"data":"AAAA","iv":"AAAAAAAAAAAAAAAA","version":1}')
    );

    expect(await store.unlock(TEST_CODE)).toBe(false);
    expect(store.status()).toBe('invalid');
  });

  it('should treat the SPA fallback page (HTML with 200) like a missing greeting', async () => {
    const fetchMock = await stubGreetingHost();
    const store = createStore();
    fetchMock.mockResolvedValue(new Response('<!doctype html><html></html>'));

    expect(await store.unlock(TEST_CODE)).toBe(false);
    expect(store.status()).toBe('invalid');
  });

  it('should not fetch anything for an empty code', async () => {
    const fetchMock = await stubGreetingHost();
    const store = createStore();

    expect(await store.unlock('  - ')).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(store.status()).toBe('invalid');
  });

  it('should be unlocking while the greeting is being opened', async () => {
    await stubGreetingHost();
    const store = createStore();

    const pending = store.unlock(TEST_CODE);

    expect(store.status()).toBe('unlocking');
    await pending;
  });

  it('should restore the greeting saved earlier in the tab session', () => {
    sessionStorage.setItem(ACCESS_SESSION_KEY, JSON.stringify(TEST_GREETING));

    expect(createStore().greeting()).toEqual(TEST_GREETING);
  });

  it('should ignore a corrupted session entry', () => {
    sessionStorage.setItem(ACCESS_SESSION_KEY, '{not json');

    expect(createStore().greeting()).toBeNull();
  });

  it.each([
    ['an object without messages', { messageKey: 'greeting.defaultTitle' }],
    ['a missing language', { ...TEST_GREETING, messages: { en: 'Hi', es: 'Hola' } }],
    ['a value that is not an object', 'greeting'],
    ['a personal title without every language', { ...TEST_GREETING, titles: { es: 'Hola' } }],
  ])('should ignore a session entry with %s', (_case, stored) => {
    sessionStorage.setItem(ACCESS_SESSION_KEY, JSON.stringify(stored));

    const store = createStore();

    expect(store.greeting()).toBeNull();
    expect(store.isUnlocked()).toBe(false);
  });

  it('should forget the greeting on lock', async () => {
    await stubGreetingHost();
    const store = createStore();
    await store.unlock(TEST_CODE);

    store.lock();

    expect(store.greeting()).toBeNull();
    expect(store.status()).toBe('idle');
    expect(sessionStorage.getItem(ACCESS_SESSION_KEY)).toBeNull();
  });
});
