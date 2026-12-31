/**
 * Zustand store: graph, selection, and UI slices.
 * Components must subscribe with selectors: useStore((s) => s.x).
 */

import { create } from 'zustand';
import { useClimbStore } from './climbStore';
import { createComputeActions } from './computeActions';
import { createGraphActions } from './graphActions';
import { readLink } from './links';
import { emptySnapshot, GRAPH_STORAGE_KEY, hasPendingSave, loadSaved, parseSaved, schedulePersist } from './persistence';
import type { AlyqonStore } from './types';

export type { Notice, IncompleteSequence, LongestSequence, HighlightedSequence } from './types';

export const MIN_SIDEBAR_WIDTH = 320;
export const MAX_SIDEBAR_WIDTH = 600;
const DEFAULT_SIDEBAR_WIDTH = 384;
const SIDEBAR_WIDTH_KEY = 'alyqon:sidebarWidth';

function loadSidebarWidth(): number {
  try {
    const stored = Number(localStorage.getItem(SIDEBAR_WIDTH_KEY));
    if (Number.isFinite(stored) && stored >= MIN_SIDEBAR_WIDTH && stored <= MAX_SIDEBAR_WIDTH) return stored;
  } catch {
    // ignore
  }
  return DEFAULT_SIDEBAR_WIDTH;
}

const saved = loadSaved();
const link = readLink();

export const useStore = create<AlyqonStore>((set, get) => {
  const compute = createComputeActions(set, get);
  const graphOps = createGraphActions(set, get);

  return {
    // Graph slice
    ...emptySnapshot(),
    unrestoredHeads: saved.heads,
    selectedSpecialCases: saved.selectedSpecialCases,
    reachabilityFilter: saved.reachabilityFilter,
    lastSequence: null,
    highlightedSequence: null,
    isComputing: false,
    rangeProgress: null,
    notice: null,
    computeSequence: compute.computeSequence,
    computeRange: compute.computeRange,
    restoreHeads: compute.restoreHeads,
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
    pendingLink: link.n,
    openNumber: async (n) => {
      set({ view: 'graph', modalOpen: false });
      if (get().isComputing) {
        set({ notice: { kind: 'warning', text: 'Wait for the current computation to finish, then try again.' } });
      } else if (await get().computeSequence(n)) {
        get().focusNode(n);
      }
    },

    // UI slice
    view: link.view,
    setView: (view) => set({ view }),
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

// Small graphs finish inside the first slice, before React mounts.
void useStore
  .getState()
  .restoreHeads(saved.heads)
  .then(async () => {
    // Computing clears the notice, which may say that the restore was cancelled.
    const { graph, heads, computeSequence, focusNode, notice } = useStore.getState();
    if (link.n !== null) {
      // Computing would turn a number that is only part of another sequence into a saved start.
      const passedThrough = graph.nodes.has(link.n) && !heads.includes(link.n);
      if (passedThrough || (await computeSequence(link.n))) focusNode(link.n);
    }
    useStore.setState({ pendingLink: null, notice: useStore.getState().notice ?? notice });
  });

if (link.climb !== null) useClimbStore.getState().begin(link.climb);

const SAVED_KEYS = ['heads', 'unrestoredHeads', 'selectedSpecialCases', 'reachabilityFilter'] as const;

/** True while adding another tab's numbers, which are saved already. */
let absorbing = false;

window.addEventListener('storage', (event) => {
  if (event.key !== GRAPH_STORAGE_KEY || !event.newValue) return;
  const { heads, unrestoredHeads } = useStore.getState();
  const known = new Set([...heads, ...unrestoredHeads]);
  const added = parseSaved(event.newValue)?.heads.filter((h) => !known.has(h)) ?? [];
  if (added.length === 0) return;
  absorbing = true;
  useStore.setState({ unrestoredHeads: [...unrestoredHeads, ...added] });
  absorbing = false;
});

useStore.subscribe((state, previous) => {
  // A save that is already waiting must include them, or it would erase them.
  if (absorbing && !hasPendingSave()) return;
  if (!SAVED_KEYS.some((key) => state[key] !== previous[key])) return;
  schedulePersist({
    heads: [...state.heads, ...state.unrestoredHeads],
    selectedSpecialCases: state.selectedSpecialCases,
    reachabilityFilter: state.reachabilityFilter,
  });
});
