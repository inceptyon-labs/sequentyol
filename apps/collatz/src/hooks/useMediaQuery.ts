/**
 * Subscribe to a CSS media query
 */

import { useEffect, useState } from 'react';

/** Viewports below Tailwind's `lg` breakpoint collapse the sidebars into drawers. */
export const NARROW_VIEWPORT_QUERY = '(max-width: 1023px)';
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    const update = () => setMatches(mql.matches);
    update();
    mql.addEventListener('change', update);
    return () => mql.removeEventListener('change', update);
  }, [query]);

  return matches;
}
