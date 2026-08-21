/**
 * Zustand store: graph, selection, and UI slices.
 * Components must subscribe with selectors: useStore((s) => s.x).
 */

import { create } from 'zustand';
import { createComputeActions } from './computeActions';
import { createGraphActions, pickSnapshot } from './graphActions';
import { loadSnapshot, schedulePersist } from './persistence';
import type { AlyqonStore, PersistedSnapshot } from './types';

export type { Notice, IncompleteSequence, LongestSequence, HighlightedSequence } from './types';

export const MIN_SIDEBAR_WIDTH = 320;
export const MAX_SIDEBAR_WIDTH = 600;
const DEFAULT_SIDEBAR_WIDTH = 384;
const SIDEBAR_WIDTH_KEY = 'alyqon:sidebarWidth';

export const QUOTA_NOTICE_TEXT = 'Graph too large to save — it will not persist across reloads.';

function loadSidebarWidth(): number {
  try {
    const stored = Number(localStorage.getItem(SIDEBAR_WIDTH_KEY));
    if (Number.isFinite(stored) && stored >= MIN_SIDEBAR_WIDTH && stored <= MAX_SIDEBAR_WIDTH) return stored;
  } catch {
    // ignore
  }
  return DEFAULT_SIDEBAR_WIDTH;
}

export const useStore = create<AlyqonStore>((set, get) => {
  const compute = createComputeActions(set, get);
  const graphOps = createGraphActions(set, get);

  return {
    // Graph slice
    ...loadSnapshot(),
    lastSequence: null,
    highlightedSequence: null,
    isComputing: false,
    rangeProgress: null,
    notice: null,
    computeSequence: compute.computeSequence,
    computeRange: compute.computeRange,
    cancelCompute: compute.cancelCompute,
    removeSequence: graphOps.removeSequence,
    clearGraph: graphOps.clearGraph,
    importGraphData: graphOps.importGraphData,
    exportGraphData: graphOps.exportGraphData,
    setHighlightedSequence: (sequence) => set({ highlightedSequence: sequence }),
    addSelectedSpecialCase: (value) => {
      const current = get().selectedSpecialCases;
      if (!current.includes(value)) set({ selectedSpecialCases: [...current, value] });
    },
    removeSelectedSpecialCase: (value) => {
      set({ selectedSpecialCases: get().selectedSpecialCases.filter((v) => v !== value) });
    },
    setNotice: (notice) => set({ notice }),

    // Selection slice
    selectedNode: null,
    modalOpen: false,
    focusRequest: null,
    selectNode: (node) => set({ selectedNode: node, modalOpen: node ? get().modalOpen : false }),
    openModal: () => {
      if (get().selectedNode) set({ modalOpen: true });
    },
    closeModal: () => set({ modalOpen: false }),
    focusNode: (id) => {
      const node = get().graph.nodes.get(id);
      if (!node) {
        set({ notice: { kind: 'warning', text: `${id.toLocaleString()} is not in the graph yet.` } });
        return;
      }
      const nonce = (get().focusRequest?.nonce ?? 0) + 1;
      set({ selectedNode: node, modalOpen: false, focusRequest: { id, nonce }, notice: null });
    },

    // UI slice
    sidebarWidth: loadSidebarWidth(),
    sidebarOpen: true,
    setSidebarWidth: (width) => {
      const clamped = Math.round(Math.max(MIN_SIDEBAR_WIDTH, Math.min(MAX_SIDEBAR_WIDTH, width)));
      set({ sidebarWidth: clamped });
      try {
        localStorage.setItem(SIDEBAR_WIDTH_KEY, String(clamped));
      } catch {
        // ignore
      }
    },
    toggleSidebar: () => set({ sidebarOpen: !get().sidebarOpen }),
  };
});

const PERSISTED_KEYS: ReadonlyArray<keyof PersistedSnapshot> = [
  'graph',
  'heads',
  'truncatedSequences',
  'selectedSpecialCases',
  'reachabilityFilter',
  'longestSequence',
];

useStore.subscribe((state, previous) => {
  if (!PERSISTED_KEYS.some((key) => state[key] !== previous[key])) return;
  schedulePersist(pickSnapshot(state), () =>
    useStore.getState().setNotice({ kind: 'warning', text: QUOTA_NOTICE_TEXT })
  );
});
