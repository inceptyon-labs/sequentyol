/**
 * Store state and action types for the Collatz app
 */

import type {
  CollatzResult,
  CollatzRule,
  CollatzGraph,
  CollatzTreeNode,
  CoralShape,
  FlatTree,
  HighlightMode,
} from '../core';

export type { HighlightMode } from '../core';

export const VIEWS = ['graph', 'tree', 'hailstone', 'rules', 'coral'] as const;
export type View = (typeof VIEWS)[number];
export type HailstoneScale = 'log' | 'linear';
export type SidebarSide = 'left' | 'right';

/** Largest number of values a single range computation may cover. */
export const MAX_RANGE_SPAN = 10000;
/** Numbers processed between yields to the event loop during a range computation. */
export const RANGE_CHUNK_SIZE = 200;
export const MAX_COMPARED = 5;
export const DEFAULT_NUMBER = 27;

export interface RangeProgress {
  readonly done: number;
  readonly total: number;
}

export interface TreeParams {
  readonly depth: number;
  readonly maxNodes: number;
}

export interface SidebarWidths {
  readonly left: number;
  readonly right: number;
}

/** A request for the active graph view to centre on a node. `seq` makes repeats distinct. */
export interface FocusRequest {
  readonly id: number;
  readonly seq: number;
}

export interface CollatzState {
  // Forward graph
  graph: CollatzGraph;
  sequences: Map<number, CollatzResult>;

  // Reverse tree
  treeRoot: number;
  treeDepth: number;
  tree: CollatzTreeNode | null;
  flatTree: FlatTree | null;
  /** Forward path from the selected tree node down to the root. */
  treePath: number[] | null;
  /** Parameters the current tree was built with; used to detect when a rebuild is due. */
  treeParams: TreeParams | null;

  // UI
  view: View;
  highlightMode: HighlightMode;
  showRecordHolders: boolean;
  hailstoneScale: HailstoneScale;
  selectedNode: number | null;
  currentSequence: CollatzResult | null;
  /** Numbers in the race; when empty, the selected number runs alone. */
  comparedNumbers: number[];
  /** True while the race is still as a link opened it, so it may start by itself. */
  autoplayRace: boolean;
  focusRequest: FocusRequest | null;
  sidebarWidths: SidebarWidths;

  // Rule lab and coral
  rule: CollatzRule;
  coral: CoralShape;

  // Range computation
  isComputing: boolean;
  rangeProgress: RangeProgress | null;

  // Settings
  maxTreeDepth: number;
  maxTreeNodes: number;

  // Actions
  computeSequence: (n: number) => CollatzResult | null;
  computeRange: (start: number, end: number) => Promise<void>;
  cancelRange: () => void;
  buildTree: (root: number, depth?: number) => void;
  selectNode: (n: number | null) => void;
  selectTreeNode: (n: number) => void;
  jumpToNumber: (n: number) => void;
  focusNode: (n: number) => void;
  setView: (view: View) => void;
  setHighlightMode: (mode: HighlightMode) => void;
  setShowRecordHolders: (show: boolean) => void;
  setHailstoneScale: (scale: HailstoneScale) => void;
  setTreeDepth: (depth: number) => void;
  setMaxTreeDepth: (depth: number) => void;
  setMaxTreeNodes: (count: number) => void;
  addCompare: (n: number) => void;
  removeCompare: (n: number) => void;
  clearCompare: () => void;
  setRace: (numbers: readonly number[]) => void;
  setRule: (rule: CollatzRule) => void;
  setCoral: (shape: Partial<CoralShape>) => void;
  setSidebarWidth: (side: SidebarSide, width: number) => void;
  clearGraph: () => void;
  clearTree: () => void;
  clearAll: () => void;
}
