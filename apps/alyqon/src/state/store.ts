/**
 * Zustand store with theme, graph, and selection slices
 */

import { create } from 'zustand';
import type { AliquotGraph, ANode } from '../core/graph';
import { createGraph, mergeSequence, importGraph, exportGraph } from '../core/graph';
import { globalCache } from '../core/cache';
import { iterateAliquot } from '../core/sequence';
import type { SequenceResult } from '../core/sequence';

export type ThemeMode = 'light' | 'natural' | 'dark';

export interface HighlightedSequence {
  chain: number[];
  length: number;
}

interface ThemeSlice {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
}

const RANGE_BATCH_SIZE = 25;
const RANGE_LOG_INTERVAL = 100;
const MAX_RANGE_SIZE = 50000;
const MAX_SEQUENCE_VALUE = 1_000_000_000_000; // 1 trillion
const MAX_RANGE_ITERATIONS = 512;
const MAX_SINGLE_ITERATIONS = 1024;

interface TruncatedSequence {
  startValue: number;
  overflowValue: number;
}

interface GraphSlice {
  graph: AliquotGraph;
  graphVersion: number; // Used to force React re-renders when graph changes
  lastSequence: SequenceResult | null;
  longestSequence: { startValue: number; length: number } | null;
  truncatedSequences: TruncatedSequence[];
  reachabilityFilter: number | null;
  highlightedSequence: HighlightedSequence | null;
  selectedSpecialCases: number[];
  isComputing: boolean;
  rangeProgress: RangeProgress | null;
  computeSequence: (n: number) => Promise<void>;
  computeRange: (start: number, end: number, options?: { magicNumber?: number | null }) => Promise<void>;
  removeSequence: (n: number) => void;
  clearGraph: () => void;
  importGraphData: (json: string) => boolean;
  exportGraphData: () => string;
  setHighlightedSequence: (sequence: HighlightedSequence | null) => void;
  addSelectedSpecialCase: (value: number) => void;
  removeSelectedSpecialCase: (value: number) => void;
}

interface SelectionSlice {
  selectedNode: ANode | null;
  selectNode: (node: ANode | null) => void;
}

type AlyqonStore = ThemeSlice & GraphSlice & SelectionSlice;
interface RangeProgress {
  processed: number;
  total: number;
  included: number;
}

/**
 * Load theme from localStorage
 */
function loadTheme(): ThemeMode {
  const stored = localStorage.getItem('alyqon:theme');
  if (stored === 'light' || stored === 'natural' || stored === 'dark') {
    return stored;
  }
  return 'light';
}

/**
 * Save theme to localStorage and update HTML attribute
 */
function saveTheme(theme: ThemeMode): void {
  localStorage.setItem('alyqon:theme', theme);
  document.documentElement.setAttribute('data-theme', theme);
}

/**
 * Load graph from localStorage
 */
function loadGraph(): AliquotGraph {
  try {
    const stored = localStorage.getItem('alyqon:v1');
    if (stored) {
      const parsed = importGraph(stored);
      if (parsed) return parsed;
    }
  } catch (error) {
    console.error('Failed to load graph from localStorage:', error);
  }
  return createGraph();
}

/**
 * Load longest sequence metadata from localStorage
 */
function loadLongestSequence(): { startValue: number; length: number } | null {
  try {
    const stored = localStorage.getItem('alyqon:longestSequence');
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to load longest sequence from localStorage:', error);
  }
  return null;
}

/**
 * Save longest sequence metadata to localStorage
 */
function saveLongestSequence(longestSequence: { startValue: number; length: number } | null): void {
  try {
    if (longestSequence) {
      localStorage.setItem('alyqon:longestSequence', JSON.stringify(longestSequence));
    } else {
      localStorage.removeItem('alyqon:longestSequence');
    }
  } catch (error) {
    console.error('Failed to save longest sequence to localStorage:', error);
  }
}

/**
 * Save graph to localStorage
 */
function saveGraph(graph: AliquotGraph): void {
  try {
    const json = exportGraph(graph);
    localStorage.setItem('alyqon:v1', json);
  } catch (error) {
    console.error('Failed to save graph to localStorage:', error);
  }
}

export const useStore = create<AlyqonStore>((set, get) => {
  // Initialize theme on store creation
  const initialTheme = loadTheme();
  saveTheme(initialTheme);

  return {
    // Theme slice
    theme: initialTheme,
    setTheme: (theme) => {
      set({ theme });
      saveTheme(theme);
    },

    // Graph slice
    graph: loadGraph(),
    graphVersion: 0,
    lastSequence: null,
    longestSequence: loadLongestSequence(),
    truncatedSequences: [],
    reachabilityFilter: null,
    highlightedSequence: null,
    selectedSpecialCases: [],
    isComputing: false,
    rangeProgress: null,

    computeSequence: async (n: number) => {
      set({ isComputing: true });
      try {
        const result = iterateAliquot(n, globalCache, MAX_SINGLE_ITERATIONS, { maxValue: MAX_SEQUENCE_VALUE });
        const currentGraph = get().graph;
        const newGraph = mergeSequence(currentGraph, result, globalCache);

        // Track truncated sequences
        const currentTruncated = get().truncatedSequences;
        const newTruncated = result.truncated && result.overflowValue
          ? [...currentTruncated, { startValue: n, overflowValue: result.overflowValue }]
          : currentTruncated;

        // Update longest sequence if this one is longer
        const currentLongest = get().longestSequence;
        const newLength = result.chain.length;
        const shouldUpdate = !currentLongest || newLength > currentLongest.length;

        const newLongest = shouldUpdate ? { startValue: n, length: newLength } : currentLongest;
        const currentVersion = get().graphVersion;

        // Force a completely new graph reference to trigger React re-renders
        const graphForState: AliquotGraph = {
          nodes: new Map(newGraph.nodes),
          edges: [...newGraph.edges],
          __edgeLookups: new Set(newGraph.__edgeLookups),
        };

        set({
          graph: graphForState,
          graphVersion: currentVersion + 1,
          lastSequence: result,
          longestSequence: newLongest,
          truncatedSequences: newTruncated,
          reachabilityFilter: null, // Clear filter for single sequence
          isComputing: false
        });
        saveGraph(newGraph);
        saveLongestSequence(newLongest);
      } catch (error) {
        console.error('Failed to compute sequence:', error);
        set({ isComputing: false });
      }
    },

    computeRange: async (start: number, end: number, options) => {
      const min = Math.min(start, end);
      const max = Math.max(start, end);
      const rangeSize = max - min + 1;
      if (rangeSize > MAX_RANGE_SIZE) {
        console.warn(`Range too large (${rangeSize.toLocaleString()}) – max supported is ${MAX_RANGE_SIZE.toLocaleString()}.`);
        set({ isComputing: false, rangeProgress: null });
        return;
      }
      set({ isComputing: true, rangeProgress: { processed: 0, total: rangeSize, included: 0 } });
      try {
        const magicNumber = options?.magicNumber ?? null;
        const initialGraph = get().graph;
        let workingGraph: AliquotGraph = {
          nodes: new Map(initialGraph.nodes),
          edges: [...initialGraph.edges],
          __edgeLookups: new Set(initialGraph.__edgeLookups),
        };
        const edgeLookup =
          workingGraph.__edgeLookups ??
          new Set<string>(workingGraph.edges.map((edge) => `${edge.source}->${edge.target}`));
        const hasMagicFilter = magicNumber !== null && magicNumber !== undefined;

        let lastResult: SequenceResult | null = null;
        let includedCount = 0;
        let processed = 0;
        let currentLongest = get().longestSequence;
        const truncated: TruncatedSequence[] = [];

        const logProgress = () => {
          console.log(
            `[Range] processed ${processed}/${rangeSize} (matches ${includedCount})`
          );
        };

        for (let n = min; n <= max; n++) {
          const result = iterateAliquot(n, globalCache, MAX_RANGE_ITERATIONS, {
            maxValue: MAX_SEQUENCE_VALUE,
          });
          processed++;

          if (result.truncated && result.overflowValue) {
            const truncMessage = `[Range] sequence for ${n} truncated after hitting ${result.overflowValue.toLocaleString()}`;
            console.warn(truncMessage);
            truncated.push({ startValue: n, overflowValue: result.overflowValue });
          }

          if (hasMagicFilter && !result.chain.includes(magicNumber!)) {
            if (processed % RANGE_BATCH_SIZE === 0) {
              set({ rangeProgress: { processed, total: rangeSize, included: includedCount } });
              await new Promise<void>((resolve) => setTimeout(resolve, 0));
              if (processed % RANGE_LOG_INTERVAL === 0 || processed === rangeSize) {
                logProgress();
              }
            }
            continue;
          }

          // Track longest sequence (only for sequences that pass the filter)
          const resultLength = result.chain.length;
          if (!currentLongest || resultLength > currentLongest.length) {
            currentLongest = { startValue: n, length: resultLength };
          }

          workingGraph = mergeSequence(workingGraph, result, globalCache, {
            mutable: true,
            edgeLookup,
          });
          lastResult = result;
          includedCount++;

          if (processed % RANGE_BATCH_SIZE === 0) {
            set({ rangeProgress: { processed, total: rangeSize, included: includedCount } });
            await new Promise<void>((resolve) => setTimeout(resolve, 0));
            if (processed % RANGE_LOG_INTERVAL === 0 || processed === rangeSize) {
              logProgress();
            }
          }
        }

        set({ rangeProgress: { processed, total: rangeSize, included: includedCount } });
        if (processed % RANGE_LOG_INTERVAL !== 0) {
          logProgress();
        }
        if (includedCount > 0) {
          // Create a new object reference to ensure React detects the state change
          const finalGraph: AliquotGraph = {
            nodes: new Map(workingGraph.nodes),
            edges: [...workingGraph.edges],
            __edgeLookups: new Set(workingGraph.__edgeLookups),
          };
          const currentVersion = get().graphVersion;
          set({
            graph: finalGraph,
            graphVersion: currentVersion + 1,
            lastSequence: lastResult,
            longestSequence: currentLongest,
            truncatedSequences: truncated,
            reachabilityFilter: magicNumber,
            isComputing: false,
            rangeProgress: null,
          });
          saveGraph(finalGraph);
          saveLongestSequence(currentLongest);
        } else {
          set({ isComputing: false, lastSequence: lastResult, longestSequence: currentLongest, truncatedSequences: truncated, reachabilityFilter: magicNumber, rangeProgress: null });
        }
      } catch (error) {
        console.error('Failed to compute range:', error);
        set({ isComputing: false, rangeProgress: null });
      }
    },

    removeSequence: (n: number) => {
      // Compute the sequence to get all nodes in the chain
      const result = iterateAliquot(n, globalCache, MAX_SINGLE_ITERATIONS, { maxValue: MAX_SEQUENCE_VALUE });
      const nodesToRemove = new Set(result.chain);

      const currentGraph = get().graph;
      const newNodes = new Map(currentGraph.nodes);

      // Remove all nodes in the sequence
      nodesToRemove.forEach((nodeValue) => {
        newNodes.delete(nodeValue);
      });

      // Remove all edges that connect to any of the removed nodes
      const newEdges = currentGraph.edges.filter(
        (edge) => !nodesToRemove.has(edge.source) && !nodesToRemove.has(edge.target)
      );

      // Rebuild edge lookup
      const newEdgeLookups = new Set(
        newEdges.map((edge) => `${edge.source}->${edge.target}`)
      );

      const newGraph: AliquotGraph = {
        nodes: newNodes,
        edges: newEdges,
        __edgeLookups: newEdgeLookups,
      };

      // Remove from truncated sequences
      const newTruncated = get().truncatedSequences.filter(
        (trunc) => trunc.startValue !== n
      );

      // Clear lastSequence if it was this sequence
      const newLastSequence = get().lastSequence?.chain[0] === n ? null : get().lastSequence;

      // Remove from selected special cases
      const newSelectedCases = get().selectedSpecialCases.filter((val) => val !== n);

      const currentVersion = get().graphVersion;
      set({
        graph: newGraph,
        graphVersion: currentVersion + 1,
        lastSequence: newLastSequence,
        truncatedSequences: newTruncated,
        highlightedSequence: null,
        selectedSpecialCases: newSelectedCases,
      });
      saveGraph(newGraph);
    },

    clearGraph: () => {
      const emptyGraph = createGraph();
      const currentVersion = get().graphVersion;
      set({
        graph: emptyGraph,
        graphVersion: currentVersion + 1,
        lastSequence: null,
        longestSequence: null,
        truncatedSequences: [],
        reachabilityFilter: null,
        highlightedSequence: null,
        selectedSpecialCases: [],
        selectedNode: null
      });
      saveGraph(emptyGraph);
      saveLongestSequence(null);
    },

    importGraphData: (json: string) => {
      const imported = importGraph(json);
      if (imported) {
        const currentVersion = get().graphVersion;
        set({ graph: imported, graphVersion: currentVersion + 1, lastSequence: null, selectedNode: null });
        saveGraph(imported);
        return true;
      }
      return false;
    },

    exportGraphData: () => {
      return exportGraph(get().graph);
    },

    setHighlightedSequence: (sequence) => {
      set({ highlightedSequence: sequence });
    },

    addSelectedSpecialCase: (value) => {
      const current = get().selectedSpecialCases;
      if (!current.includes(value)) {
        set({ selectedSpecialCases: [...current, value] });
      }
    },

    removeSelectedSpecialCase: (value) => {
      const current = get().selectedSpecialCases;
      set({ selectedSpecialCases: current.filter((v) => v !== value) });
    },

    // Selection slice
    selectedNode: null,
    selectNode: (node) => {
      set({ selectedNode: node });
    },
  };
});

// Initialize theme on module load
const initialTheme = loadTheme();
saveTheme(initialTheme);
