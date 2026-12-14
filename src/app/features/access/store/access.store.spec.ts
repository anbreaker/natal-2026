import { TestBed } from '@angular/core/testing';

import { ACCESS_SESSION_KEY, GREETING_OPEN_REPORT_PATH } from '@features/access/const/access.const';
import { GREETING_OPEN_REPORT_URL } from '@features/access/const/greeting-open-report.token';
import {
  greetingUrlFor,
  provideTestGreetingKdf,
  stubGreetingHost,
  TEST_CODE,
  TEST_GREETING,
  TEST_GREETING_KDF,
} from '@features/access/testing/encrypted-greeting.fixture';
import { deriveGreetingSecrets } from '@features/access/utils/greeting-crypto';

import { AccessStore } from './access.store';

const createStore = (reportUrl: string | null = null): AccessStore => {
  TestBed.configureTestingModule({
    providers: [
      provideTestGreetingKdf(),
      { provide: GREETING_OPEN_REPORT_URL, useValue: reportUrl },
    ],
  });

  return TestBed.inject(AccessStore);
};

const reportCalls = (fetchMock: ReturnType<typeof vi.fn>): unknown[][] =>
  fetchMock.mock.calls.filter(([url]) => url === GREETING_OPEN_REPORT_PATH);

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

  it('should report a successful open with its id and receipt, without waiting for it', async () => {
    const fetchMock = await stubGreetingHost();
    const store = createStore(GREETING_OPEN_REPORT_PATH);
    const { id, receipt } = await deriveGreetingSecrets(TEST_CODE, TEST_GREETING_KDF);

    expect(await store.unlock(TEST_CODE)).toBe(true);
    expect(reportCalls(fetchMock)).toEqual([
      [
        GREETING_OPEN_REPORT_PATH,
        {
          body: JSON.stringify({ id, receipt }),
          headers: { 'Content-Type': 'application/json' },
          keepalive: true,
          method: 'POST',
        },
      ],
    ]);
  });

  it('should not report a code that opens nothing', async () => {
    const fetchMock = await stubGreetingHost();
    const store = createStore(GREETING_OPEN_REPORT_PATH);

    await store.unlock('codigo-que-no-existe-para-nadie');

    expect(reportCalls(fetchMock)).toEqual([]);
  });

  it('should not report anything when reporting is off, as outside production', async () => {
    const fetchMock = await stubGreetingHost();
    const store = createStore(null);

    await store.unlock(TEST_CODE);

    expect(reportCalls(fetchMock)).toEqual([]);
  });

  it('should still open the greeting when the report fails', async () => {
    const fetchMock = await stubGreetingHost();
    const serveGreeting = fetchMock.getMockImplementation();
    fetchMock.mockImplementation(async (url: string, init?: RequestInit) =>
      url === GREETING_OPEN_REPORT_PATH
        ? Promise.reject(new Error('offline'))
        : serveGreeting?.(url, init)
    );
    const store = createStore(GREETING_OPEN_REPORT_PATH);

    expect(await store.unlock(TEST_CODE)).toBe(true);
    expect(store.greeting()).toEqual(TEST_GREETING);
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
