/**
 * Graph data structure and merge operations
 */

import type { Classification } from './aliquot';
import { classify, isColossallyAbundant } from './aliquot';
import type { SequenceResult } from './sequence';
import type { AliquotCache } from './cache';

export interface NodeFlags {
  terminal?: boolean;
  inCycle?: boolean;
  perfect?: boolean;
  aspiring?: boolean;
  amicable?: boolean;
  sociable?: boolean;
  colossallyAbundant?: boolean;
  /** Leaf of a sequence that hit the step limit */
  capped?: boolean;
}

export interface ANode {
  readonly id: number;
  readonly value: number;
  s?: number;
  class?: Classification;
  flags?: NodeFlags;
}

export interface AEdge {
  readonly source: number;
  readonly target: number;
}

export interface AliquotGraph {
  nodes: Map<number, ANode>;
  edges: AEdge[];
  /** `${source}->${target}` for every edge, for O(1) duplicate checks */
  edgeKeys: Set<string>;
}

export function edgeKey(source: number, target: number): string {
  return `${source}->${target}`;
}

export function createGraph(): AliquotGraph {
  return { nodes: new Map(), edges: [], edgeKeys: new Set() };
}

/** Shallow-copies the containers so the result can be mutated safely. */
export function cloneGraph(graph: AliquotGraph): AliquotGraph {
  return {
    nodes: new Map(graph.nodes),
    edges: [...graph.edges],
    edgeKeys: new Set(graph.edgeKeys),
  };
}

export function addEdge(graph: AliquotGraph, source: number, target: number): void {
  const key = edgeKey(source, target);
  if (graph.edgeKeys.has(key)) return;
  graph.edges.push({ source, target });
  graph.edgeKeys.add(key);
}

function flagsForValue(value: number, s: number, result: SequenceResult, existing?: NodeFlags): NodeFlags {
  const { chain, cycle, terminated, perfect, capped } = result;
  const flags: NodeFlags = { ...existing };
  const isAmicablePair = !!cycle && cycle.length === 2 && !perfect;
  const isSociable = !!cycle && cycle.length > 2 && !perfect;

  if (value === 0 || (value === 1 && terminated)) flags.terminal = true;

  if (perfect) {
    if (s === value) {
      flags.perfect = true;
      flags.inCycle = true;
    } else {
      flags.aspiring = true;
    }
  } else if (cycle && cycle.includes(value)) {
    flags.inCycle = true;
    if (isAmicablePair) flags.amicable = true;
    else if (isSociable) flags.sociable = true;
  }

  if (isColossallyAbundant(value)) flags.colossallyAbundant = true;
  if (capped && value === chain[chain.length - 1]) flags.capped = true;

  return flags;
}

/**
 * Merges a sequence result into the graph. Mutates `graph` in place when
 * `mutable` is set; otherwise works on a shallow copy.
 */
export function mergeSequence(
  graph: AliquotGraph,
  result: SequenceResult,
  cache: AliquotCache,
  options?: { mutable?: boolean }
): AliquotGraph {
  const target = options?.mutable ? graph : cloneGraph(graph);
  const { chain, cycle, perfect } = result;
  const isAmicablePair = !!cycle && cycle.length === 2 && !perfect;
  const isSociable = !!cycle && cycle.length > 2 && !perfect;

  chain.forEach((value) => {
    const s = value > 0 ? cache.get(value) : 0;
    const existing = target.nodes.get(value);
    const flags = flagsForValue(value, s, result, existing?.flags);
    const node: ANode = existing
      ? { ...existing, flags: Object.keys(flags).length > 0 ? flags : undefined }
      : {
          id: value,
          value,
          s,
          class: value > 0 ? classify(value, s) : undefined,
          flags: Object.keys(flags).length > 0 ? flags : undefined,
        };
    target.nodes.set(value, node);
  });

  for (let i = 0; i < chain.length - 1; i++) {
    const source = chain[i];
    const next = chain[i + 1];
    if (source === undefined || next === undefined) continue;
    addEdge(target, source, next);
    if (isAmicablePair && cycle.includes(source) && cycle.includes(next)) {
      addEdge(target, next, source);
    }
  }

  if (perfect && cycle && cycle[0] !== undefined) {
    addEdge(target, cycle[0], cycle[0]);
  }

  if (isSociable) {
    const first = cycle[0];
    const last = cycle[cycle.length - 1];
    if (first !== undefined && last !== undefined) addEdge(target, last, first);
  }

  return target;
}

export interface GraphStats {
  nodeCount: number;
  edgeCount: number;
  perfectCount: number;
  cycleCount: number;
  deficientCount: number;
  abundantCount: number;
  colossallyAbundantCount: number;
}

export function getGraphStats(graph: AliquotGraph): GraphStats {
  const stats: GraphStats = {
    nodeCount: graph.nodes.size,
    edgeCount: graph.edges.length,
    perfectCount: 0,
    cycleCount: 0,
    deficientCount: 0,
    abundantCount: 0,
    colossallyAbundantCount: 0,
  };

  graph.nodes.forEach((node) => {
    if (node.flags?.perfect) stats.perfectCount++;
    if (node.flags?.inCycle) stats.cycleCount++;
    if (node.flags?.colossallyAbundant) stats.colossallyAbundantCount++;
    if (node.class === 'deficient') stats.deficientCount++;
    if (node.class === 'abundant') stats.abundantCount++;
  });

  return stats;
}
