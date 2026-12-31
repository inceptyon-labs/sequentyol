/**
 * State of the climb: one aliquot sequence of any size, factored term by term.
 * It lives outside the view, so a climb carries on while the graph is open.
 */

import { create } from 'zustand';
import { runClimb } from '../core/climbClient';
import type { ClimbTerm } from '../core/climbMath';
import type { ClimbEnd } from '../core/climbProtocol';

/** Terms computed before asking whether to go on */
export const TERMS_PER_RUN = 1000;
const MINUTE = 60_000;
const BUDGETS_MS = [15_000, MINUTE, 5 * MINUTE, 15 * MINUTE, 60 * MINUTE] as const;

export type ClimbStatus = 'idle' | 'running' | 'stopped' | ClimbEnd;

interface ClimbState {
  start: bigint | null;
  /** Factored terms; the index is the step */
  terms: readonly ClimbTerm[];
  /** The next number, known but not factored yet */
  pending: bigint | null;
  status: ClimbStatus;
  budgetLevel: number;
  maxTerms: number;
  /** When work on the pending number began */
  pendingSince: number;
  hoverStep: number | null;
  selectedStep: number | null;
  begin: (start: bigint) => void;
  stop: () => void;
  /** Resumes a climb that stopped, with more time or more terms if it ran out. */
  keepGoing: () => void;
  setHoverStep: (step: number | null) => void;
  setSelectedStep: (step: number | null) => void;
}

export function budgetMs(level: number): number {
  return BUDGETS_MS[Math.min(level, BUDGETS_MS.length - 1)] ?? BUDGETS_MS[0];
}

let endRun: (() => void) | null = null;

export const useClimbStore = create<ClimbState>((set, get) => {
  const run = () => {
    const { terms, pending, budgetLevel, maxTerms } = get();
    if (pending === null) return;
    set({ status: 'running', pendingSince: Date.now() });
    endRun = runClimb(
      {
        value: pending,
        seen: terms.map((term) => term.value),
        maxTerms: maxTerms - terms.length,
        budgetMs: budgetMs(budgetLevel),
      },
      {
        onTerms: (batch) =>
          set({
            terms: [...get().terms, ...batch],
            pending: batch[batch.length - 1]?.next ?? null,
            pendingSince: Date.now(),
          }),
        onEnd: (status) => {
          endRun = null;
          set(status === 'ended' || status === 'loop' ? { status, pending: null } : { status });
        },
      }
    );
  };

  return {
    start: null,
    terms: [],
    pending: null,
    status: 'idle',
    budgetLevel: 0,
    maxTerms: TERMS_PER_RUN,
    pendingSince: 0,
    hoverStep: null,
    selectedStep: null,
    begin: (start) => {
      endRun?.();
      set({
        start,
        terms: [],
        pending: start,
        budgetLevel: 0,
        maxTerms: TERMS_PER_RUN,
        hoverStep: null,
        selectedStep: null,
      });
      run();
    },
    stop: () => {
      if (get().status !== 'running') return;
      endRun?.();
      endRun = null;
      set({ status: 'stopped' });
    },
    keepGoing: () => {
      const { status, budgetLevel, maxTerms } = get();
      if (status === 'hard') set({ budgetLevel: budgetLevel + 1 });
      else if (status === 'paused') set({ maxTerms: maxTerms + TERMS_PER_RUN });
      else if (status !== 'stopped' && status !== 'failed') return;
      set({ selectedStep: null });
      run();
    },
    setHoverStep: (hoverStep) => set({ hoverStep }),
    setSelectedStep: (selectedStep) => set({ selectedStep }),
  };
});

/** The step on show: hovered, then picked, then the newest. */
export function useActiveStep(): number {
  return useClimbStore((s) => {
    const last = s.terms.length - (s.pending === null || (s.status === 'running' && s.terms.length > 0) ? 1 : 0);
    return s.hoverStep ?? s.selectedStep ?? last;
  });
}
