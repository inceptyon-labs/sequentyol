/**
 * Chunked range computation that yields to the event loop between chunks
 * so the UI stays responsive and the run can be cancelled.
 */

import {
  computeCollatzSequence,
  mergeSequence,
  type CollatzGraph,
  type CollatzResult,
} from '../core';
import { RANGE_CHUNK_SIZE } from './types';

export interface CancelSignal {
  cancelled: boolean;
}

export interface RangeRunInput {
  readonly start: number;
  readonly end: number;
  readonly graph: CollatzGraph;
  readonly sequences: Map<number, CollatzResult>;
  readonly signal: CancelSignal;
  readonly onProgress: (graph: CollatzGraph, done: number, total: number) => void;
}

export interface RangeRunOutput {
  readonly graph: CollatzGraph;
  readonly sequences: Map<number, CollatzResult>;
  readonly lastComputed: number | null;
  readonly cancelled: boolean;
}

function yieldToEventLoop(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/** Fresh wrapper so React sees a new graph object while the Map/array are shared. */
function snapshot(graph: CollatzGraph): CollatzGraph {
  return { nodes: graph.nodes, edges: graph.edges, __edgeLookups: graph.__edgeLookups };
}

export async function runRangeComputation(input: RangeRunInput): Promise<RangeRunOutput> {
  const { start, end, signal, onProgress } = input;
  const total = end - start + 1;

  // Work on private copies so the previous graph object is never mutated.
  const sequences = new Map(input.sequences);
  const edgeLookup = new Set(input.graph.__edgeLookups ?? []);
  let graph: CollatzGraph = {
    nodes: new Map(input.graph.nodes),
    edges: [...input.graph.edges],
    __edgeLookups: edgeLookup,
  };

  let done = 0;
  let lastComputed: number | null = null;

  while (done < total) {
    if (signal.cancelled) break;

    const chunkEnd = Math.min(done + RANGE_CHUNK_SIZE, total);
    for (let i = done; i < chunkEnd; i++) {
      const n = start + i;
      let result = sequences.get(n);
      if (!result) {
        result = computeCollatzSequence(n);
        sequences.set(n, result);
      }
      graph = mergeSequence(graph, result, { mutable: true, edgeLookup });
      lastComputed = n;
    }
    done = chunkEnd;

    onProgress(snapshot(graph), done, total);
    if (done < total) await yieldToEventLoop();
  }

  return { graph: snapshot(graph), sequences, lastComputed, cancelled: signal.cancelled };
}
