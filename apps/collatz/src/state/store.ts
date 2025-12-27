/**
 * Collatz app state management with Zustand
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  computeCollatzSequence,
  createGraph,
  mergeSequence,
  buildReverseTree,
  flattenTree,
  type CollatzResult,
  type CollatzGraph,
  type CollatzTreeNode,
  type FlatTreeNode,
  type FlatTreeEdge,
} from '../core';

export type ViewMode = 'forward' | 'tree';
export type ChartMode = 'graph' | 'hailstone';
export type HighlightMode = 'stoppingTime' | 'peak' | 'none';

export interface CollatzState {
  // Graph state
  graph: CollatzGraph;
  sequences: Map<number, CollatzResult>;

  // Tree state (reverse Collatz)
  treeRoot: number;
  treeDepth: number;
  tree: CollatzTreeNode | null;
  flatTree: { nodes: FlatTreeNode[]; edges: FlatTreeEdge[] } | null;

  // UI state
  viewMode: ViewMode;
  chartMode: ChartMode;
  highlightMode: HighlightMode;
  showRecordHolders: boolean;
  selectedNode: number | null;
  currentSequence: CollatzResult | null;

  // Settings
  maxTreeDepth: number;
  maxTreeNodes: number;

  // Actions
  computeSequence: (n: number) => CollatzResult;
  computeRange: (start: number, end: number) => void;
  buildTree: (root: number, depth?: number) => void;
  setViewMode: (mode: ViewMode) => void;
  setChartMode: (mode: ChartMode) => void;
  setHighlightMode: (mode: HighlightMode) => void;
  setShowRecordHolders: (show: boolean) => void;
  selectNode: (n: number | null) => void;
  setTreeDepth: (depth: number) => void;
  clearGraph: () => void;
  clearTree: () => void;
  clearAll: () => void;
}

export const useCollatzStore = create<CollatzState>()(
  persist(
    (set, get) => ({
      // Initial state
      graph: createGraph(),
      sequences: new Map(),
      treeRoot: 1,
      treeDepth: 5,
      tree: null,
      flatTree: null,
      viewMode: 'forward',
      chartMode: 'graph',
      highlightMode: 'stoppingTime',
      showRecordHolders: true,
      selectedNode: null,
      currentSequence: null,
      maxTreeDepth: 8,
      maxTreeNodes: 1000,

      // Actions
      computeSequence: (n: number) => {
        const state = get();

        // Check cache
        let result = state.sequences.get(n);
        if (!result) {
          result = computeCollatzSequence(n);
        }

        // Update state
        set((s) => {
          const newSequences = new Map(s.sequences);
          newSequences.set(n, result!);

          const newGraph = mergeSequence(s.graph, result!, { mutable: false });

          return {
            sequences: newSequences,
            graph: newGraph,
            currentSequence: result,
            selectedNode: n,
          };
        });

        return result;
      },

      computeRange: (start: number, end: number) => {
        const state = get();
        let graph = state.graph;
        const sequences = new Map(state.sequences);
        const edgeLookup = graph.__edgeLookups ?? new Set<string>();

        // Process range
        const actualStart = Math.max(1, Math.min(start, end));
        const actualEnd = Math.max(start, end);
        const limit = Math.min(actualEnd - actualStart + 1, 10000);

        for (let i = 0; i < limit; i++) {
          const n = actualStart + i;
          let result = sequences.get(n);
          if (!result) {
            result = computeCollatzSequence(n);
            sequences.set(n, result);
          }
          graph = mergeSequence(graph, result, { mutable: true, edgeLookup });
        }

        // Create fresh graph object for React to detect change
        set({
          sequences,
          graph: {
            nodes: graph.nodes,
            edges: graph.edges,
            __edgeLookups: graph.__edgeLookups,
          },
          currentSequence: sequences.get(actualEnd) ?? null,
          selectedNode: actualEnd,
        });
      },

      buildTree: (root: number, depth?: number) => {
        const state = get();
        const actualDepth = depth ?? state.treeDepth;

        const tree = buildReverseTree(root, actualDepth, state.maxTreeNodes);
        const flatTree = flattenTree(tree);

        set({
          treeRoot: root,
          treeDepth: actualDepth,
          tree,
          flatTree,
        });
      },

      setViewMode: (mode: ViewMode) => set({ viewMode: mode }),

      setChartMode: (mode: ChartMode) => set({ chartMode: mode }),

      setHighlightMode: (mode: HighlightMode) => set({ highlightMode: mode }),

      setShowRecordHolders: (show: boolean) => set({ showRecordHolders: show }),

      selectNode: (n: number | null) => {
        if (n === null) {
          set({ selectedNode: null, currentSequence: null });
          return;
        }

        const state = get();
        let result = state.sequences.get(n);

        if (!result) {
          result = computeCollatzSequence(n);
          const newSequences = new Map(state.sequences);
          newSequences.set(n, result);
          set({ sequences: newSequences });
        }

        set({ selectedNode: n, currentSequence: result });
      },

      setTreeDepth: (depth: number) => {
        set({ treeDepth: Math.min(depth, get().maxTreeDepth) });
      },

      clearGraph: () => set({
        graph: createGraph(),
        sequences: new Map(),
        currentSequence: null,
        selectedNode: null,
      }),

      clearTree: () => set({
        tree: null,
        flatTree: null,
      }),

      clearAll: () => set({
        graph: createGraph(),
        sequences: new Map(),
        tree: null,
        flatTree: null,
        currentSequence: null,
        selectedNode: null,
      }),
    }),
    {
      name: 'collatz:v1',
      partialize: (state) => ({
        viewMode: state.viewMode,
        chartMode: state.chartMode,
        highlightMode: state.highlightMode,
        showRecordHolders: state.showRecordHolders,
        treeDepth: state.treeDepth,
      }),
    }
  )
);
