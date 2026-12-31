import { useEffect } from 'react';
import { replaceQuery } from '@sequentyol/ui';
import { useClimbStore } from '../state/climbStore';
import { linkQuery } from '../state/links';
import { useStore } from '../state/store';

/** Keeps the address bar pointing at what is on screen. */
export function useUrlSync(): void {
  const view = useStore((s) => s.view);
  const n = useStore((s) => s.pendingLink ?? s.selectedNode?.value ?? s.lastSequence?.chain[0] ?? null);
  const climb = useClimbStore((s) => s.start);

  useEffect(() => {
    replaceQuery(linkQuery({ view, n, climb }));
  }, [view, n, climb]);
}
