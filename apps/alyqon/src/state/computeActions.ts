/**
 * Compute actions: single-number (worker) and chunked range computation.
 */

import { globalCache, iterateAliquot, type SequenceResult } from '@sequentyol/math';
import { cloneGraph, mergeSequence } from '../core/graph';
import { CANCELLED_MESSAGE, cancelWorkerCompute, computeAliquot } from '../core/worker';
import type { IncompleteSequence, LongestSequence, StoreGet, StoreSet } from './types';

/** Work done before handing the main thread back to the browser */
const SLICE_MS = 24;
export const MAX_RANGE_SIZE = 50000;
export const MAX_SEQUENCE_VALUE = 1_000_000_000_000; // 10^12
const MAX_ITERATIONS = 1024;

let cancelRequested = false;

function incompleteFor(n: number, result: SequenceResult): IncompleteSequence | null {
  const last = result.chain[result.chain.length - 1];
  if (last === undefined) return null;
  if (result.truncated) return { startValue: n, reason: 'overflow', lastValue: result.overflowValue ?? last };
  if (result.capped) return { startValue: n, reason: 'capped', lastValue: last };
  return null;
}

/** Append-and-dedupe by start value. */
export function appendIncomplete(
  current: readonly IncompleteSequence[],
  additions: readonly IncompleteSequence[]
): IncompleteSequence[] {
  if (additions.length === 0) return [...current];
  const byStart = new Map<number, IncompleteSequence>();
  current.forEach((entry) => byStart.set(entry.startValue, entry));
  additions.forEach((entry) => byStart.set(entry.startValue, entry));
  return Array.from(byStart.values());
}

export function appendHeads(current: readonly number[], additions: readonly number[]): number[] {
  if (additions.length === 0) return [...current];
  const set = new Set(current);
  additions.forEach((h) => set.add(h));
  return Array.from(set);
}

function without(current: readonly number[], removed: readonly number[]): number[] {
  const gone = new Set(removed);
  return current.filter((h) => !gone.has(h));
}

function longer(current: LongestSequence | null, startValue: number, length: number): LongestSequence {
  return !current || length > current.length ? { startValue, length } : current;
}

const yieldToBrowser = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

interface BatchInput {
  values: Iterable<number>;
  total: number;
  /** Keep only sequences that reach this value */
  magic?: number | null;
  /** Saved start values being rebuilt; whatever is not reached stays in `unrestoredHeads` */
  restoring?: readonly number[];
}

export function createComputeActions(set: StoreSet, get: StoreGet) {
  const computeSequence = async (n: number): Promise<boolean> => {
    if (get().isComputing) return false;
    cancelRequested = false;
    set({ isComputing: true, rangeProgress: null, notice: null });
    try {
      const result = await computeAliquot(n, MAX_ITERATIONS, MAX_SEQUENCE_VALUE);
      const state = get();
      const incomplete = incompleteFor(n, result);
      set({
        graph: mergeSequence(state.graph, result, globalCache),
        heads: appendHeads(state.heads, [n]),
        lastSequence: result,
        longestSequence: longer(state.longestSequence, n, result.chain.length),
        truncatedSequences: appendIncomplete(state.truncatedSequences, incomplete ? [incomplete] : []),
        reachabilityFilter: null,
        isComputing: false,
      });
      return true;
    } catch (error) {
      const cancelled = error instanceof Error && error.message === CANCELLED_MESSAGE;
      set({
        isComputing: false,
        notice: cancelled
          ? { kind: 'info', text: 'Computation cancelled.' }
          : { kind: 'error', text: `Failed to compute the sequence for ${n.toLocaleString()}.` },
      });
      return false;
    }
  };

  /**
   * Computes many sequences in short slices. The graph is published once at
   * the end: every publish restarts the layout, which costs far more than the maths.
   */
  const runBatch = async ({ values, total, magic = null, restoring }: BatchInput) => {
    cancelRequested = false;
    const graph = cloneGraph(get().graph);
    const heads: number[] = [];
    const incomplete: IncompleteSequence[] = [];
    let longest = get().longestSequence;
    let lastResult: SequenceResult | null = null;
    let processed = 0;

    const progress = () => set({ rangeProgress: { processed, total, included: heads.length, restoring: !!restoring } });
    set({ isComputing: true, notice: null });
    progress();

    let sliceStart = performance.now();
    for (const n of values) {
      if (cancelRequested) break;
      const result = iterateAliquot(n, globalCache, MAX_ITERATIONS, { maxValue: MAX_SEQUENCE_VALUE });
      processed++;

      if (magic === null || result.chain.includes(magic)) {
        mergeSequence(graph, result, globalCache, { mutable: true });
        heads.push(n);
        const entry = incompleteFor(n, result);
        if (entry) incomplete.push(entry);
        longest = longer(longest, n, result.chain.length);
        lastResult = result;
      }

      if (performance.now() - sliceStart > SLICE_MS) {
        progress();
        await yieldToBrowser();
        sliceStart = performance.now();
      }
    }

    const state = get();
    set({
      ...(heads.length > 0 ? { graph } : {}),
      heads: appendHeads(state.heads, heads),
      // Another tab may have added numbers since the restore began, so only drop what was rebuilt.
      ...(restoring ? { unrestoredHeads: without(state.unrestoredHeads, restoring.slice(0, processed)) } : {}),
      truncatedSequences: appendIncomplete(state.truncatedSequences, incomplete),
      longestSequence: longest,
      isComputing: false,
      rangeProgress: null,
    });
    return { processed, included: heads.length, lastResult, cancelled: cancelRequested };
  };

  const computeRange = async (start: number, end: number, options?: { magicNumber?: number | null }): Promise<void> => {
    if (get().isComputing) return;
    const min = Math.min(start, end);
    const max = Math.max(start, end);
    const total = max - min + 1;
    if (total > MAX_RANGE_SIZE) {
      set({
        notice: {
          kind: 'warning',
          text: `Range too large (${total.toLocaleString()} values). The maximum is ${MAX_RANGE_SIZE.toLocaleString()}.`,
        },
      });
      return;
    }

    function* range() {
      for (let n = min; n <= max; n++) yield n;
    }
    const magic = options?.magicNumber ?? null;
    const { processed, included, lastResult, cancelled } = await runBatch({ values: range(), total, magic });

    if (included > 0) set({ lastSequence: lastResult, reachabilityFilter: magic });
    if (cancelled) {
      set({
        notice: { kind: 'info', text: `Cancelled after ${processed.toLocaleString()} of ${total.toLocaleString()} numbers.` },
      });
    } else if (magic !== null && included === 0) {
      set({
        notice: {
          kind: 'info',
          text: `No sequence in ${min.toLocaleString()}–${max.toLocaleString()} reaches ${magic.toLocaleString()}.`,
        },
      });
    }
  };

  const restoreHeads = async (heads: readonly number[]): Promise<void> => {
    if (heads.length === 0 || get().isComputing) return;
    const { processed, cancelled } = await runBatch({ values: heads, total: heads.length, restoring: heads });
    if (cancelled) {
      set({
        notice: {
          kind: 'warning',
          text: `Showing ${processed.toLocaleString()} of ${heads.length.toLocaleString()} saved numbers. The rest are still saved; reload to restore them.`,
        },
      });
    }
  };

  const cancelCompute = () => {
    cancelRequested = true;
    cancelWorkerCompute();
  };

  return { computeSequence, computeRange, restoreHeads, cancelCompute };
}
