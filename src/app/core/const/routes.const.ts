/** Single source of truth for route paths: never write a path as a string literal elsewhere. */
export const ROUTE_PATHS = {
  greeting: 'greeting',
  notFound: '**',
  root: '',
} as const;

export type RoutePath = (typeof ROUTE_PATHS)[keyof typeof ROUTE_PATHS];
