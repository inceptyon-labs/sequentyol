import { useCallback } from 'react';
import { useClimbStore } from '../state/climbStore';
import { useStore } from '../state/store';

/** Leaves the graph and climbs from `start`. */
export function useOpenClimb(): (start: number) => void {
  const setView = useStore((s) => s.setView);
  const closeModal = useStore((s) => s.closeModal);
  const begin = useClimbStore((s) => s.begin);

  return useCallback(
    (start) => {
      closeModal();
      setView('climb');
      // Keep the progress of a climb that already began at this number.
      if (useClimbStore.getState().start !== BigInt(start)) begin(BigInt(start));
    },
    [setView, closeModal, begin]
  );
}
