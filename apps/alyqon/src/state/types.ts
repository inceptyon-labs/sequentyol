/**
 * Shared store types
 */

import type { AliquotGraph, ANode } from '../core/graph';
import type { SequenceResult } from '@sequentyol/math';
import type { View } from './links';

export interface Notice {
  kind: 'info' | 'warning' | 'error';
  text: string;
}

export interface IncompleteSequence {
  startValue: number;
  reason: 'overflow' | 'capped';
  lastValue: number;
}

export interface LongestSequence {
  startValue: number;
  length: number;
}

export interface RangeProgress {
  processed: number;
  total: number;
  included: number;
  /** Rebuilding the saved graph rather than running a user request */
  restoring?: boolean;
}

export interface HighlightedSequence {
  chain: number[];
  length: number;
}

export interface FocusRequest {
  id: number;
  nonce: number;
}

/** Graph state carried by exports and imports */
export interface PersistedSnapshot {
  graph: AliquotGraph;
  heads: number[];
  /** Start values not in the graph yet, left out by a cancelled restore, or added in another tab. They stay saved. */
  unrestoredHeads: readonly number[];
  truncatedSequences: IncompleteSequence[];
  selectedSpecialCases: number[];
  reachabilityFilter: number | null;
  longestSequence: LongestSequence | null;
}

/** What localStorage holds; the graph itself is recomputed from `heads`. */
export interface SavedState {
  heads: number[];
  selectedSpecialCases: number[];
  reachabilityFilter: number | null;
}

export interface GraphSlice extends PersistedSnapshot {
  lastSequence: SequenceResult | null;
  highlightedSequence: HighlightedSequence | null;
  isComputing: boolean;
  rangeProgress: RangeProgress | null;
  notice: Notice | null;
  /** Resolves to true once the sequence is in the graph, false if it failed or was cancelled. */
  computeSequence: (n: number) => Promise<boolean>;
  computeRange: (start: number, end: number, options?: { magicNumber?: number | null }) => Promise<void>;
  /** Rebuilds the graph for previously computed start values. */
  restoreHeads: (heads: readonly number[]) => Promise<void>;
  cancelCompute: () => void;
  removeSequence: (n: number) => void;
  clearGraph: () => void;
  importGraphData: (json: string) => boolean;
  exportGraphData: () => string;
  setHighlightedSequence: (sequence: HighlightedSequence | null) => void;
  addSelectedSpecialCase: (value: number) => void;
  removeSelectedSpecialCase: (value: number) => void;
  setNotice: (notice: Notice | null) => void;
}

export interface SelectionSlice {
  selectedNode: ANode | null;
  modalOpen: boolean;
  focusRequest: FocusRequest | null;
  selectNode: (node: ANode | null) => void;
  openModal: () => void;
  closeModal: () => void;
  /** Select a node by value and ask the graph to center on it */
  focusNode: (id: number) => void;
  /** Number from a link, waiting for the saved graph to load */
  pendingLink: number | null;
  /** Show the graph with this number computed and selected */
  openNumber: (n: number) => Promise<void>;
}

export interface UiSlice {
  view: View;
  setView: (view: View) => void;
  sidebarWidth: number;
  sidebarOpen: boolean;
  setSidebarWidth: (width: number) => void;
  toggleSidebar: () => void;
}

export type AlyqonStore = GraphSlice & SelectionSlice & UiSlice;

export type StoreSet = (partial: Partial<AlyqonStore>) => void;
export type StoreGet = () => AlyqonStore;
