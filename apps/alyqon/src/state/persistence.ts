/**
 * Persistence. localStorage holds only the start values (version 2) and the
 * graph is recomputed on load; exported files carry the full graph (version 1).
 */

import type { AliquotGraph } from '../core/graph';
import { createGraph } from '../core/graph';
import { graphFromArrays } from '../core/graphImport';
import { decodeHeads, encodeHeads } from './headRanges';
import { deriveHeads } from './reachability';
import type { IncompleteSequence, LongestSequence, PersistedSnapshot, SavedState } from './types';

export const GRAPH_STORAGE_KEY = 'alyqon:v1';
const LEGACY_LONGEST_KEY = 'alyqon:longestSequence';
const MAX_HEAD = 1_000_000_000_000; // 10^12
const SAVE_DEBOUNCE_MS = 300;

export function serializeSnapshot(snapshot: PersistedSnapshot): string {
  const data = {
    version: 1,
    nodes: Array.from(snapshot.graph.nodes.values()),
    edges: snapshot.graph.edges,
    heads: snapshot.heads,
    unrestoredHeads: encodeHeads(snapshot.unrestoredHeads),
    truncatedSequences: snapshot.truncatedSequences,
    selectedSpecialCases: snapshot.selectedSpecialCases,
    reachabilityFilter: snapshot.reachabilityFilter,
    longestSequence: snapshot.longestSequence,
    timestamp: Date.now(),
  };
  return JSON.stringify(data, null, 2);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function numberArray(value: unknown): number[] {
  return Array.isArray(value) ? value.filter((v): v is number => typeof v === 'number' && Number.isFinite(v)) : [];
}

function parseIncomplete(value: unknown): IncompleteSequence[] {
  if (!Array.isArray(value)) return [];
  const parsed: IncompleteSequence[] = [];
  value.forEach((raw) => {
    if (!isRecord(raw) || typeof raw.startValue !== 'number') return;
    // Legacy entries only carried { startValue, overflowValue }
    if (typeof raw.overflowValue === 'number') {
      parsed.push({ startValue: raw.startValue, reason: 'overflow', lastValue: raw.overflowValue });
    } else if ((raw.reason === 'overflow' || raw.reason === 'capped') && typeof raw.lastValue === 'number') {
      parsed.push({ startValue: raw.startValue, reason: raw.reason, lastValue: raw.lastValue });
    }
  });
  return parsed;
}

function parseLongest(value: unknown): LongestSequence | null {
  if (!isRecord(value) || typeof value.startValue !== 'number' || typeof value.length !== 'number') return null;
  return { startValue: value.startValue, length: value.length };
}

/**
 * Parses an exported file (or a version 1 saved graph). Malformed nodes and
 * edges are dropped; missing sections fall back to sane defaults.
 */
export function parseSnapshot(json: string): PersistedSnapshot | null {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return null;
  }
  if (!isRecord(data) || data.version !== 1) return null;

  const graph: AliquotGraph = graphFromArrays(data.nodes, data.edges);
  const heads = numberArray(data.heads).filter((h) => graph.nodes.has(h));
  const reachabilityFilter = typeof data.reachabilityFilter === 'number' ? data.reachabilityFilter : null;

  return {
    graph,
    heads: heads.length > 0 ? heads : deriveHeads(graph),
    unrestoredHeads: decodeHeads(data.unrestoredHeads, MAX_HEAD),
    truncatedSequences: parseIncomplete(data.truncatedSequences),
    selectedSpecialCases: numberArray(data.selectedSpecialCases),
    reachabilityFilter,
    longestSequence: parseLongest(data.longestSequence),
  };
}

export function emptySnapshot(): PersistedSnapshot {
  return {
    graph: createGraph(),
    heads: [],
    unrestoredHeads: [],
    truncatedSequences: [],
    selectedSpecialCases: [],
    reachabilityFilter: null,
    longestSequence: null,
  };
}

export function serializeSaved(saved: SavedState): string {
  return JSON.stringify({
    version: 2,
    heads: encodeHeads(saved.heads),
    selectedSpecialCases: saved.selectedSpecialCases,
    reachabilityFilter: saved.reachabilityFilter,
  });
}

export function parseSaved(json: string): SavedState | null {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return null;
  }
  if (!isRecord(data)) return null;
  if (data.version === 2) {
    return {
      heads: decodeHeads(data.heads, MAX_HEAD),
      selectedSpecialCases: numberArray(data.selectedSpecialCases),
      reachabilityFilter: typeof data.reachabilityFilter === 'number' ? data.reachabilityFilter : null,
    };
  }
  // Version 1 stored every node and edge; only its start values are still needed.
  const legacy = parseSnapshot(json);
  if (!legacy) return null;
  return {
    heads: decodeHeads(legacy.heads, MAX_HEAD),
    selectedSpecialCases: legacy.selectedSpecialCases,
    reachabilityFilter: legacy.reachabilityFilter,
  };
}

export function loadSaved(): SavedState {
  let saved: SavedState | null = null;
  try {
    const stored = localStorage.getItem(GRAPH_STORAGE_KEY);
    if (stored) saved = parseSaved(stored);
    localStorage.removeItem(LEGACY_LONGEST_KEY);
  } catch {
    // Storage unavailable: start empty.
  }
  return saved ?? { heads: [], selectedSpecialCases: [], reachabilityFilter: null };
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let pending: SavedState | null = null;

/** True while a change waits to be written. */
export const hasPendingSave = (): boolean => pending !== null;

function flush(): void {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = null;
  if (!pending) return;
  const json = serializeSaved(pending);
  pending = null;
  try {
    // Another tab may have written since this one last did, so compare with what is stored now.
    if (json !== localStorage.getItem(GRAPH_STORAGE_KEY)) localStorage.setItem(GRAPH_STORAGE_KEY, json);
  } catch {
    // Storage unavailable: the graph stays in memory.
  }
}

if (typeof window !== 'undefined') window.addEventListener('pagehide', flush);

export function schedulePersist(saved: SavedState): void {
  pending = saved;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, SAVE_DEBOUNCE_MS);
}
