/**
 * Head-based reachability helpers for the aliquot graph.
 * A "head" is a number the user asked to compute; everything else in the
 * graph exists only because some head reaches it.
 */

import type { AEdge, AliquotGraph } from '../core/graph';
import { createGraph, edgeKey } from '../core/graph';
import type { LongestSequence } from './types';

export type Adjacency = Map<number, number[]>;

export function buildOutgoing(edges: readonly AEdge[]): Adjacency {
  const map: Adjacency = new Map();
  edges.forEach((edge) => {
    const list = map.get(edge.source);
    if (list) list.push(edge.target);
    else map.set(edge.source, [edge.target]);
  });
  return map;
}

export function buildIncoming(edges: readonly AEdge[]): Adjacency {
  const map: Adjacency = new Map();
  edges.forEach((edge) => {
    const list = map.get(edge.target);
    if (list) list.push(edge.source);
    else map.set(edge.target, [edge.source]);
  });
  return map;
}

export function reachableFrom(heads: Iterable<number>, outgoing: Adjacency): Set<number> {
  const reachable = new Set<number>();
  const stack: number[] = [];
  for (const head of heads) {
    if (!reachable.has(head)) {
      reachable.add(head);
      stack.push(head);
    }
  }
  while (stack.length > 0) {
    const current = stack.pop();
    if (current === undefined) break;
    const next = outgoing.get(current);
    if (!next) continue;
    for (const target of next) {
      if (!reachable.has(target)) {
        reachable.add(target);
        stack.push(target);
      }
    }
  }
  return reachable;
}

/** Keeps only the nodes in `keep` and the edges between them. */
export function pruneGraph(graph: AliquotGraph, keep: Set<number>): AliquotGraph {
  const pruned = createGraph();
  graph.nodes.forEach((node, id) => {
    if (keep.has(id)) pruned.nodes.set(id, node);
  });
  graph.edges.forEach((edge) => {
    if (keep.has(edge.source) && keep.has(edge.target)) {
      pruned.edges.push(edge);
      pruned.edgeKeys.add(edgeKey(edge.source, edge.target));
    }
  });
  return pruned;
}

/** Follows the aliquot successor from `head` until the chain repeats or ends. */
export function walkChain(head: number, outgoing: Adjacency): number[] {
  const chain: number[] = [];
  const seen = new Set<number>();
  let current: number | undefined = head;
  while (current !== undefined && !seen.has(current)) {
    chain.push(current);
    seen.add(current);
    current = outgoing.get(current)?.[0];
  }
  return chain;
}

export function longestFromHeads(heads: readonly number[], outgoing: Adjacency): LongestSequence | null {
  let longest: LongestSequence | null = null;
  heads.forEach((head) => {
    const length = walkChain(head, outgoing).length;
    if (!longest || length > longest.length) longest = { startValue: head, length };
  });
  return longest;
}

/**
 * Heads for graphs saved before heads were tracked: sources (no incoming
 * edges) plus cycle members, so isolated cycles stay reachable.
 */
export function deriveHeads(graph: AliquotGraph): number[] {
  const incoming = buildIncoming(graph.edges);
  const heads: number[] = [];
  graph.nodes.forEach((node, id) => {
    if (!incoming.has(id) || node.flags?.inCycle) heads.push(id);
  });
  return heads;
}
