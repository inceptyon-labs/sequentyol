/**
 * Graph data structures for Collatz visualization
 */

import type { CollatzResult } from './collatz';
import { isStoppingTimeRecord, isPeakRecord } from './records';

export interface CollatzNode {
  readonly id: number;
  readonly value: number;
  stoppingTime?: number;
  totalStoppingTime?: number;
  peak?: number;
  flags?: {
    inCycle?: boolean; // Part of the 4-2-1 cycle
    isOne?: boolean; // The termination point
    isStoppingTimeRecord?: boolean;
    isPeakRecord?: boolean;
  };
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

/**
 * Create an empty graph
 */
export function createGraph(): CollatzGraph {
  return {
    nodes: new Map(),
    edges: [],
    __edgeLookups: new Set(),
  };
}

/**
 * Merge a Collatz sequence result into the graph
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

  const { chain, stoppingTime, totalStoppingTime, peak } = result;

  // Add all nodes in the chain
  for (let i = 0; i < chain.length; i++) {
    const value = chain[i];
    if (value === undefined) continue;

    if (!nodes.has(value)) {
      const node: CollatzNode = {
        id: value,
        value,
        stoppingTime: i === 0 ? stoppingTime : undefined,
        totalStoppingTime: i === 0 ? totalStoppingTime : undefined,
        peak: i === 0 ? peak : undefined,
        flags: {
          inCycle: value === 1 || value === 2 || value === 4,
          isOne: value === 1,
          isStoppingTimeRecord: isStoppingTimeRecord(value),
          isPeakRecord: isPeakRecord(value),
        },
      };
      nodes.set(value, node);
    }
  }

  // Add edges (n -> collatz(n))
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

  return {
    nodes,
    edges,
    __edgeLookups: edgeLookup,
  };
}

/**
 * Export graph to JSON
 */
export function exportGraph(graph: CollatzGraph): string {
  const nodes = Array.from(graph.nodes.values());
  const edges = graph.edges;
  return JSON.stringify({ nodes, edges }, null, 2);
}

/**
 * Import graph from JSON
 */
export function importGraph(json: string): CollatzGraph | null {
  try {
    const data = JSON.parse(json);
    if (!data.nodes || !data.edges) return null;

    const nodes = new Map<number, CollatzNode>();
    for (const node of data.nodes) {
      nodes.set(node.id, node);
    }

    const edgeLookup = new Set<string>();
    for (const edge of data.edges) {
      edgeLookup.add(`${edge.source}->${edge.target}`);
    }

    return {
      nodes,
      edges: data.edges,
      __edgeLookups: edgeLookup,
    };
  } catch {
    return null;
  }
}
