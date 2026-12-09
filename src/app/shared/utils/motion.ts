export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** False where matchMedia does not exist (server, older test DOMs), so motion stays the default. */
export function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia(REDUCED_MOTION_QUERY).matches;
}
