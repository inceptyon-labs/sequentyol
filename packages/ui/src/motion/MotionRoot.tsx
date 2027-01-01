/**
 * Loads the animation code once the page is idle. Until it arrives, every
 * change is shown at once, so nothing waits for it or stays hidden without it.
 */

import { createContext, startTransition, useCallback, useContext, useState, type ReactNode } from 'react';
import { LazyMotion, MotionConfig, type FeatureBundle } from 'motion/react';

/** Small parts: thumbs, rows, notices */
export const SNAP = { type: 'spring', visualDuration: 0.22, bounce: 0 } as const;
/** Large surfaces: drawers, panels, dialogs */
export const GLIDE = { type: 'spring', visualDuration: 0.32, bounce: 0 } as const;

const MAX_WAIT_MS = 2000;

const whenIdle = () =>
  new Promise<void>((resolve) => {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(() => resolve(), { timeout: MAX_WAIT_MS });
    else setTimeout(resolve, 300);
  });

const MotionReady = createContext(false);

/** False until elements can animate in. Use it to skip a hidden starting state. */
export const useMotionReady = (): boolean => useContext(MotionReady);

export function MotionRoot({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);

  const loadFeatures = useCallback(async (): Promise<FeatureBundle> => {
    await whenIdle();
    try {
      const { default: features } = await import('./features');
      startTransition(() => setReady(true));
      return features;
    } catch {
      return new Promise(() => undefined);
    }
  }, []);

  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user" transition={SNAP}>
        <MotionReady.Provider value={ready}>{children}</MotionReady.Provider>
      </MotionConfig>
    </LazyMotion>
  );
}
