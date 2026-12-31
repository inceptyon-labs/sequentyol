import { useEffect, useState } from 'react';

const BASE_MS = 700;
const MS_PER_POINT = 14;
const MAX_MS = 2400;

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Runs from 0 to 1 each time `key` changes; stays at 1 when reduced motion is requested. */
export function useReveal(key: string, points: number): number {
  const [state, setState] = useState({ key: '', progress: 0 });

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const duration = Math.min(MAX_MS, BASE_MS + points * MS_PER_POINT);
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const progress = Math.min(1, Math.max(0, now - start) / duration);
      setState({ key, progress });
      if (progress < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [key, points]);

  if (state.key === key) return state.progress;
  return prefersReducedMotion() ? 1 : 0;
}
