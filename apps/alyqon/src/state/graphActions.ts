/**
 * Graph maintenance actions: remove, clear, import, export.
 */

import { emptySnapshot, parseSnapshot, serializeSnapshot } from './persistence';
import { buildOutgoing, longestFromHeads, pruneGraph, reachableFrom } from './reachability';
import type { PersistedSnapshot, StoreGet, StoreSet } from './types';

function pickSnapshot(state: PersistedSnapshot): PersistedSnapshot {
  return {
    graph: state.graph,
    heads: state.heads,
    unrestoredHeads: state.unrestoredHeads,
    truncatedSequences: state.truncatedSequences,
    selectedSpecialCases: state.selectedSpecialCases,
    reachabilityFilter: state.reachabilityFilter,
    longestSequence: state.longestSequence,
  };
}

export function createGraphActions(set: StoreSet, get: StoreGet) {
  const removeSequence = (n: number) => {
    const state = get();
    const heads = state.heads.filter((h) => h !== n);
    const reachable = reachableFrom(heads, buildOutgoing(state.graph.edges));
    const graph = pruneGraph(state.graph, reachable);
    const headSet = new Set(heads);
    const selectedNode = state.selectedNode && reachable.has(state.selectedNode.id) ? state.selectedNode : null;

    set({
      graph,
      heads,
      unrestoredHeads: state.unrestoredHeads.filter((h) => h !== n),
      longestSequence: longestFromHeads(heads, buildOutgoing(graph.edges)),
      truncatedSequences: state.truncatedSequences.filter((t) => headSet.has(t.startValue)),
      lastSequence: state.lastSequence?.chain[0] === n ? null : state.lastSequence,
      highlightedSequence: null,
      selectedSpecialCases: state.selectedSpecialCases.filter((v) => v !== n),
      selectedNode,
      modalOpen: selectedNode ? state.modalOpen : false,
    });
  };

  const clearGraph = () => {
    set({
      ...emptySnapshot(),
      lastSequence: null,
      highlightedSequence: null,
      selectedNode: null,
      modalOpen: false,
      notice: null,
    });
  };

  const importGraphData = (json: string): boolean => {
    const parsed = parseSnapshot(json);
    if (!parsed) return false;
    set({
      graph: parsed.graph,
      heads: parsed.heads,
      unrestoredHeads: parsed.unrestoredHeads,
      longestSequence: longestFromHeads(parsed.heads, buildOutgoing(parsed.graph.edges)),
      truncatedSequences: [],
      reachabilityFilter: null,
      highlightedSequence: null,
      selectedSpecialCases: [],
      lastSequence: null,
      selectedNode: null,
      modalOpen: false,
      notice: null,
    });
    return true;
  };

  const exportGraphData = () => serializeSnapshot(pickSnapshot(get()));

  return { removeSequence, clearGraph, importGraphData, exportGraphData };
}
