import { useEffect, useState } from 'react';
import { useReducedMotion } from '@sequentyol/ui';

const BASE_MS = 700;
const MS_PER_POINT = 14;
const MAX_MS = 2400;

/** Runs from 0 to 1 each time `key` changes; stays at 1 when reduced motion is requested. */
export function useReveal(key: string, points: number): number {
  const reduced = useReducedMotion();
  const [state, setState] = useState({ key: '', progress: 0 });

  useEffect(() => {
    if (reduced) return;
    const duration = Math.min(MAX_MS, BASE_MS + points * MS_PER_POINT);
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const progress = Math.min(1, Math.max(0, now - start) / duration);
      setState({ key, progress });
      if (progress < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [key, points, reduced]);

  if (reduced) return 1;
  return state.key === key ? state.progress : 0;
}
