/**
 * Graph data structures for Collatz visualization
 */

import { isPeakRecord, isStoppingTimeRecord, type CollatzResult } from '@sequentyol/math';

export interface CollatzNodeFlags {
  /** Part of the 4-2-1 cycle */
  readonly inCycle: boolean;
  /** The termination point */
  readonly isOne: boolean;
  readonly isStoppingTimeRecord: boolean;
  readonly isPeakRecord: boolean;
}

export interface CollatzNode {
  readonly id: number;
  readonly value: number;
  /** Steps until the first value below n. Present once n was computed directly. */
  readonly stoppingTime?: number;
  /** Steps to 1. Present once n was computed directly. */
  readonly totalStoppingTime?: number;
  readonly peak?: number;
  readonly flags: CollatzNodeFlags;
}

export interface CollatzEdge {
  readonly source: number;
  readonly target: number;
}

export interface CollatzGraph {
  nodes: Map<number, CollatzNode>;
  edges: CollatzEdge[];
  __edgeLookups?: Set<string>;
}

export function createGraph(): CollatzGraph {
  return { nodes: new Map(), edges: [], __edgeLookups: new Set() };
}

export function createNode(value: number): CollatzNode {
  return {
    id: value,
    value,
    flags: {
      inCycle: value === 1 || value === 2 || value === 4,
      isOne: value === 1,
      isStoppingTimeRecord: isStoppingTimeRecord(value),
      isPeakRecord: isPeakRecord(value),
    },
  };
}

/** True once the node has been computed directly (not just seen as an intermediate). */
export function hasStats(node: CollatzNode): boolean {
  return node.totalStoppingTime !== undefined;
}

function withStats(node: CollatzNode, result: CollatzResult): CollatzNode {
  return {
    ...node,
    stoppingTime: result.stoppingTime,
    totalStoppingTime: result.totalStoppingTime,
    peak: result.peak,
  };
}

/** Running maximum of chain[i..] for every i, in one backward pass. */
function suffixStats(chain: readonly number[]): { peak: number[] } {
  const peak = new Array<number>(chain.length);
  let running = -Infinity;
  for (let i = chain.length - 1; i >= 0; i--) {
    running = Math.max(running, chain[i] ?? -Infinity);
    peak[i] = running;
  }
  return { peak };
}

/**
 * Merge a Collatz sequence result into the graph.
 * The start value always receives its stats, even if it was first seen as an intermediate.
 */
export function mergeSequence(
  graph: CollatzGraph,
  result: CollatzResult,
  options?: { mutable?: boolean; edgeLookup?: Set<string> }
): CollatzGraph {
  const mutable = options?.mutable ?? false;
  const nodes = mutable ? graph.nodes : new Map(graph.nodes);
  const edges = mutable ? graph.edges : [...graph.edges];
  const edgeLookup = options?.edgeLookup ?? graph.__edgeLookups ?? new Set<string>();

  const { chain } = result;
  const derived = result.terminated ? suffixStats(chain) : null;

  for (let i = 0; i < chain.length; i++) {
    const value = chain[i];
    if (value === undefined) continue;

    const existing = nodes.get(value);
    if (existing && hasStats(existing)) continue;
    const base = existing ?? createNode(value);
    if (i === 0) {
      nodes.set(value, withStats(base, result));
    } else if (derived) {
      // Every node on a terminating chain knows its own steps-to-1 and peak:
      // they are just the suffix of this chain.
      nodes.set(value, {
        ...base,
        totalStoppingTime: chain.length - 1 - i,
        peak: derived.peak[i],
      });
    } else {
      nodes.set(value, base);
    }
  }

  for (let i = 0; i < chain.length - 1; i++) {
    const source = chain[i];
    const target = chain[i + 1];
    if (source === undefined || target === undefined) continue;

    const edgeKey = `${source}->${target}`;
    if (!edgeLookup.has(edgeKey)) {
      edgeLookup.add(edgeKey);
      edges.push({ source, target });
    }
  }

  return { nodes, edges, __edgeLookups: edgeLookup };
}

export interface Neighbors {
  /** The node each node steps to */
  readonly next: ReadonlyMap<number, number>;
  /** The first node in the graph that steps to each node */
  readonly prev: ReadonlyMap<number, number>;
}

export function indexNeighbors(edges: readonly CollatzEdge[]): Neighbors {
  const next = new Map<number, number>();
  const prev = new Map<number, number>();
  for (const { source, target } of edges) {
    if (!next.has(source)) next.set(source, target);
    if (!prev.has(target)) prev.set(target, source);
  }
  return { next, prev };
}
