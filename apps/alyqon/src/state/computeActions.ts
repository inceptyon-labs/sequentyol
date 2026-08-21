/**
 * Compute actions: single-number (worker) and chunked range computation.
 */

import { globalCache } from '../core/cache';
import { mergeSequence } from '../core/graph';
import { iterateAliquot } from '../core/sequence';
import type { SequenceResult } from '../core/sequence';
import { CANCELLED_MESSAGE, cancelWorkerCompute, computeAliquot } from '../core/worker';
import type { IncompleteSequence, LongestSequence, StoreGet, StoreSet } from './types';

const RANGE_BATCH_SIZE = 25;
const PUBLISH_INTERVAL_MS = 400;
export const MAX_RANGE_SIZE = 50000;
export const MAX_SEQUENCE_VALUE = 1_000_000_000_000; // 10^12
const MAX_RANGE_ITERATIONS = 512;
const MAX_SINGLE_ITERATIONS = 1024;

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

function longer(current: LongestSequence | null, startValue: number, length: number): LongestSequence {
  return !current || length > current.length ? { startValue, length } : current;
}

const yieldToBrowser = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export function createComputeActions(set: StoreSet, get: StoreGet) {
  const computeSequence = async (n: number): Promise<void> => {
    if (get().isComputing) return;
    cancelRequested = false;
    set({ isComputing: true, rangeProgress: null, notice: null });
    try {
      const result = await computeAliquot(n, MAX_SINGLE_ITERATIONS, MAX_SEQUENCE_VALUE);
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
    } catch (error) {
      const cancelled = error instanceof Error && error.message === CANCELLED_MESSAGE;
      set({
        isComputing: false,
        notice: cancelled
          ? { kind: 'info', text: 'Computation cancelled.' }
          : { kind: 'error', text: `Failed to compute the sequence for ${n.toLocaleString()}.` },
      });
    }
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

    cancelRequested = false;
    const magic = options?.magicNumber ?? null;
    set({ isComputing: true, notice: null, rangeProgress: { processed: 0, total, included: 0 } });

    let processed = 0;
    let included = 0;
    let lastResult: SequenceResult | null = null;
    let longest = get().longestSequence;
    let pendingHeads: number[] = [];
    let pendingIncomplete: IncompleteSequence[] = [];
    let lastPublish = performance.now();

    // Publishes a fresh graph reference so React sees the in-place merges.
    const publish = () => {
      const state = get();
      set({
        graph: { ...state.graph },
        heads: appendHeads(state.heads, pendingHeads),
        truncatedSequences: appendIncomplete(state.truncatedSequences, pendingIncomplete),
        lastSequence: lastResult,
        longestSequence: longest,
        rangeProgress: { processed, total, included },
      });
      pendingHeads = [];
      pendingIncomplete = [];
      lastPublish = performance.now();
    };

    for (let n = min; n <= max; n++) {
      if (cancelRequested) break;
      const result = iterateAliquot(n, globalCache, MAX_RANGE_ITERATIONS, { maxValue: MAX_SEQUENCE_VALUE });
      processed++;

      if (magic === null || result.chain.includes(magic)) {
        // Merge into the live graph so partial results survive cancellation.
        mergeSequence(get().graph, result, globalCache, { mutable: true });
        pendingHeads.push(n);
        const incomplete = incompleteFor(n, result);
        if (incomplete) pendingIncomplete.push(incomplete);
        longest = longer(longest, n, result.chain.length);
        lastResult = result;
        included++;
      }

      if (processed % RANGE_BATCH_SIZE === 0) {
        if (pendingHeads.length > 0 && performance.now() - lastPublish > PUBLISH_INTERVAL_MS) publish();
        else set({ rangeProgress: { processed, total, included } });
        await yieldToBrowser();
      }
    }

    publish();
    const cancelled = cancelRequested;
    let notice = null;
    if (cancelled) {
      notice = { kind: 'info' as const, text: `Cancelled after ${processed.toLocaleString()} of ${total.toLocaleString()} numbers.` };
    } else if (magic !== null && included === 0) {
      notice = { kind: 'info' as const, text: `No sequence in ${min.toLocaleString()}–${max.toLocaleString()} reaches ${magic.toLocaleString()}.` };
    }
    set({
      isComputing: false,
      rangeProgress: null,
      reachabilityFilter: included > 0 ? magic : get().reachabilityFilter,
      notice,
    });
  };

  const cancelCompute = () => {
    cancelRequested = true;
    cancelWorkerCompute();
  };

  return { computeSequence, computeRange, cancelCompute };
}
