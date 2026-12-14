import { loadWebAnalytics,VERCEL_ANALYTICS_SCRIPT } from './web-analytics';

describe('loadWebAnalytics', () => {
  afterEach(() => {
    document.head.querySelectorAll('script').forEach((script) => script.remove());
  });

  it('should add the Vercel Web Analytics script once, deferred', () => {
    loadWebAnalytics(document);
    loadWebAnalytics(document);

    const scripts = document.head.querySelectorAll<HTMLScriptElement>(
      `script[src="${VERCEL_ANALYTICS_SCRIPT}"]`
    );
    expect(scripts).toHaveLength(1);
    expect(scripts[0].defer).toBe(true);
  });
});
