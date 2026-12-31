/**
 * View, race, rule lab and coral actions for the Collatz store
 */

import { isValidCollatzInput, isValidRule, type CollatzResult } from '../core';
import { MAX_COMPARED, type CollatzState } from './types';

type ViewActionKeys =
  | 'setView'
  | 'addCompare'
  | 'removeCompare'
  | 'clearCompare'
  | 'setRace'
  | 'setRule'
  | 'setCoral';

type SetState = (partial: Partial<CollatzState>) => void;
type Get = () => CollatzState;

export function createViewActions(
  set: SetState,
  get: Get,
  ensureSequence: (n: number) => CollatzResult
): Pick<CollatzState, ViewActionKeys> {
  const setLineup = (comparedNumbers: number[]) => set({ comparedNumbers, autoplayRace: false });

  return {
    setView: (view) => set({ view, treePath: null, autoplayRace: false }),

    addCompare: (n) => {
      if (!isValidCollatzInput(n)) return;
      const { comparedNumbers } = get();
      if (comparedNumbers.includes(n) || comparedNumbers.length >= MAX_COMPARED) return;
      ensureSequence(n);
      setLineup([...comparedNumbers, n]);
    },
    removeCompare: (n) => setLineup(get().comparedNumbers.filter((x) => x !== n)),
    clearCompare: () => setLineup([]),
    setRace: (numbers) => {
      const lineup = [...new Set(numbers)].filter(isValidCollatzInput).slice(0, MAX_COMPARED);
      lineup.forEach(ensureSequence);
      setLineup(lineup);
    },

    setRule: (rule) => {
      if (isValidRule(rule)) set({ rule });
    },
    setCoral: (shape) => set({ coral: { ...get().coral, ...shape } }),
  };
}
