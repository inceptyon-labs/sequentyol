/**
 * Collatz app state management with Zustand
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  computeCollatzSequence,
  isValidCollatzInput,
  createGraph,
  mergeSequence,
  hasStats,
  CLASSIC_RULE,
  DEFAULT_CORAL,
  type CollatzResult,
} from '../core';
import { runRangeComputation, type CancelSignal } from './rangeRunner';
import { createTreeActions } from './treeActions';
import { createViewActions } from './viewActions';
import { restoreSaved } from './persistence';
import {
  MAX_RANGE_SPAN,
  type CollatzState,
  type FocusRequest,
} from './types';

export * from './types';

let activeRange: CancelSignal | null = null;
let focusSeq = 0;

function nextFocus(id: number): FocusRequest {
  focusSeq += 1;
  return { id, seq: focusSeq };
}

export const useCollatzStore = create<CollatzState>()(
  persist(
    (set, get) => {
      /** Return the cached sequence for n, computing and caching it if needed. */
      const ensureSequence = (n: number): CollatzResult => {
        const state = get();
        const cached = state.sequences.get(n);
        if (cached) return cached;
        const result = computeCollatzSequence(n);
        const sequences = new Map(state.sequences);
        sequences.set(n, result);
        set({ sequences });
        return result;
      };

      return {
        graph: createGraph(),
        sequences: new Map(),
        treeRoot: 1,
        treeDepth: 5,
        tree: null,
        flatTree: null,
        treePath: null,
        treeParams: null,
        view: 'graph',
        highlightMode: 'stoppingTime',
        showRecordHolders: true,
        hailstoneScale: 'log',
        selectedNode: null,
        currentSequence: null,
        comparedNumbers: [],
        autoplayRace: false,
        focusRequest: null,
        rule: CLASSIC_RULE,
        coral: DEFAULT_CORAL,
        sidebarWidths: { left: 288, right: 288 },
        isComputing: false,
        rangeProgress: null,
        maxTreeDepth: 8,
        maxTreeNodes: 1000,

        ...createTreeActions(set, get, ensureSequence),
        ...createViewActions(set, get, ensureSequence),

        computeSequence: (n) => {
          if (!isValidCollatzInput(n)) return null;
          const state = get();
          const cached = state.sequences.get(n);
          const node = state.graph.nodes.get(n);

          // Already in the graph with stats: just select it, keep node positions.
          if (cached && node && hasStats(node)) {
            set({ selectedNode: n, currentSequence: cached, treePath: null });
            return cached;
          }

          const result = cached ?? computeCollatzSequence(n);
          const sequences = new Map(state.sequences);
          sequences.set(n, result);
          set({
            sequences,
            graph: mergeSequence(state.graph, result),
            currentSequence: result,
            selectedNode: n,
            treePath: null,
          });
          return result;
        },

        computeRange: async (start, end) => {
          const state = get();
          if (state.isComputing) return;
          const lo = Math.max(1, Math.min(start, end));
          const hi = Math.min(Math.max(start, end), lo + MAX_RANGE_SPAN - 1);
          if (!isValidCollatzInput(lo) || !isValidCollatzInput(hi)) return;

          const signal: CancelSignal = { cancelled: false };
          activeRange = signal;
          set({ isComputing: true, rangeProgress: { done: 0, total: hi - lo + 1 } });

          const output = await runRangeComputation({
            start: lo,
            end: hi,
            graph: state.graph,
            sequences: state.sequences,
            signal,
            onProgress: (done, total) => {
              if (activeRange === signal) set({ rangeProgress: { done, total } });
            },
          });

          // Cleared while running: drop the result.
          if (activeRange !== signal) return;
          activeRange = null;

          // Keep whatever was added while the range ran.
          const current = get();
          const { sequences } = output;
          let { graph } = output;
          for (const [n, result] of current.sequences) {
            if (!sequences.has(n)) sequences.set(n, result);
            const node = current.graph.nodes.get(n);
            const merged = graph.nodes.get(n);
            if (node && hasStats(node) && !(merged && hasStats(merged))) graph = mergeSequence(graph, result);
          }
          const last = output.lastComputed;
          set({
            graph,
            sequences,
            isComputing: false,
            rangeProgress: null,
            ...(last !== null && current.selectedNode === state.selectedNode
              ? { selectedNode: last, currentSequence: sequences.get(last) ?? null, treePath: null }
              : {}),
          });
        },

        cancelRange: () => {
          if (activeRange) activeRange.cancelled = true;
        },

        selectNode: (n) => {
          if (n === null) {
            set({ selectedNode: null, currentSequence: null, treePath: null });
            return;
          }
          if (!isValidCollatzInput(n)) return;
          const result = ensureSequence(n);
          set({ selectedNode: n, currentSequence: result, treePath: null });
        },

        jumpToNumber: (n) => {
          if (!isValidCollatzInput(n)) return;
          const state = get();
          if (state.view !== 'tree') {
            state.computeSequence(n);
          } else if (state.flatTree?.nodes.some((node) => node.id === n)) {
            state.selectTreeNode(n);
          } else {
            state.buildTree(n);
            state.selectTreeNode(n);
          }
          set({ focusRequest: nextFocus(n) });
        },

        focusNode: (n) => set({ focusRequest: nextFocus(n) }),

        setHighlightMode: (mode) => set({ highlightMode: mode }),
        setShowRecordHolders: (show) => set({ showRecordHolders: show }),
        setHailstoneScale: (scale) => set({ hailstoneScale: scale }),

        setSidebarWidth: (side, width) =>
          set({ sidebarWidths: { ...get().sidebarWidths, [side]: Math.round(width) } }),

        clearGraph: () => {
          get().cancelRange();
          activeRange = null;
          set({
            graph: createGraph(),
            sequences: new Map(),
            currentSequence: null,
            selectedNode: null,
            comparedNumbers: [],
            treePath: null,
            isComputing: false,
            rangeProgress: null,
          });
        },

        clearAll: () => {
          get().clearGraph();
          get().clearTree();
        },
      };
    },
    {
      name: 'collatz:v1',
      partialize: (state) => ({
        view: state.view,
        highlightMode: state.highlightMode,
        showRecordHolders: state.showRecordHolders,
        hailstoneScale: state.hailstoneScale,
        treeDepth: state.treeDepth,
        maxTreeDepth: state.maxTreeDepth,
        maxTreeNodes: state.maxTreeNodes,
        sidebarWidths: state.sidebarWidths,
      }),
      merge: (saved, current) => ({ ...current, ...restoreSaved(saved) }),
    }
  )
);
