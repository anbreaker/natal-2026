/** Served by Vercel itself once Web Analytics is enabled for the project: no npm package needed. */
export const VERCEL_ANALYTICS_SCRIPT = '/_vercel/insights/script.js';

/** Production only (see main.ts): the dev server has no such path. Cookieless, no consent banner. */
export const loadWebAnalytics = (doc: Document): void => {
  if (doc.head.querySelector(`script[src="${VERCEL_ANALYTICS_SCRIPT}"]`)) return;

  const script = doc.createElement('script');
  script.defer = true;
  script.src = VERCEL_ANALYTICS_SCRIPT;
  doc.head.append(script);
};
