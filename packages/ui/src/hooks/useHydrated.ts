import { useSyncExternalStore } from 'react';

const never = () => () => undefined;

/** False while a prerendered page is being built or taken over by React, true after that. */
export function useHydrated(): boolean {
  return useSyncExternalStore(never, () => true, () => false);
}
