/**
 * localStorage persistence: one compact blob, debounced writes, quota-aware.
 */

import type { AliquotGraph } from '../core/graph';
import { createGraph } from '../core/graph';
import { graphFromArrays } from '../core/graphImport';
import { deriveHeads } from './reachability';
import type { IncompleteSequence, LongestSequence, PersistedSnapshot } from './types';

export const GRAPH_STORAGE_KEY = 'alyqon:v1';
const LEGACY_LONGEST_KEY = 'alyqon:longestSequence';
const SAVE_DEBOUNCE_MS = 300;

export function serializeSnapshot(snapshot: PersistedSnapshot, indent = 0): string {
  const data = {
    version: 1,
    nodes: Array.from(snapshot.graph.nodes.values()),
    edges: snapshot.graph.edges,
    heads: snapshot.heads,
    truncatedSequences: snapshot.truncatedSequences,
    selectedSpecialCases: snapshot.selectedSpecialCases,
    reachabilityFilter: snapshot.reachabilityFilter,
    longestSequence: snapshot.longestSequence,
    timestamp: Date.now(),
  };
  return indent > 0 ? JSON.stringify(data, null, indent) : JSON.stringify(data);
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
 * Parses a snapshot (persisted blob or exported file). Malformed nodes and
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
    truncatedSequences: [],
    selectedSpecialCases: [],
    reachabilityFilter: null,
    longestSequence: null,
  };
}

export function loadSnapshot(): PersistedSnapshot {
  let snapshot: PersistedSnapshot | null = null;
  try {
    const stored = localStorage.getItem(GRAPH_STORAGE_KEY);
    if (stored) snapshot = parseSnapshot(stored);
  } catch {
    snapshot = null;
  }
  const result = snapshot ?? emptySnapshot();

  // One-time migration of the old standalone longest-sequence key
  try {
    const legacy = localStorage.getItem(LEGACY_LONGEST_KEY);
    if (legacy !== null) {
      if (!result.longestSequence) result.longestSequence = parseLongest(JSON.parse(legacy));
      localStorage.removeItem(LEGACY_LONGEST_KEY);
    }
  } catch {
    // ignore
  }
  return result;
}

export function isQuotaExceeded(error: unknown): boolean {
  if (!(error instanceof DOMException)) return false;
  return (
    error.name === 'QuotaExceededError' ||
    error.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    error.code === 22 ||
    error.code === 1014
  );
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;

export function schedulePersist(snapshot: PersistedSnapshot, onQuotaExceeded: () => void): void {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      localStorage.setItem(GRAPH_STORAGE_KEY, serializeSnapshot(snapshot));
    } catch (error) {
      if (isQuotaExceeded(error)) onQuotaExceeded();
    }
  }, SAVE_DEBOUNCE_MS);
}
