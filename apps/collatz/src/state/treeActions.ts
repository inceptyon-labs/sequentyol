/**
 * Reverse-tree actions for the Collatz store
 */

import {
  buildReverseTree,
  flattenTree,
  forwardPathToRoot,
  isValidCollatzInput,
  MAX_TREE_DEPTH,
  MAX_TREE_NODES,
  MIN_TREE_NODES,
  type CollatzResult,
} from '../core';
import type { CollatzState } from './types';

type TreeActionKeys =
  | 'buildTree'
  | 'selectTreeNode'
  | 'setTreeDepth'
  | 'setMaxTreeDepth'
  | 'setMaxTreeNodes'
  | 'clearTree';

type Set = (partial: Partial<CollatzState>) => void;
type Get = () => CollatzState;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Math.round(value)));

export function createTreeActions(
  set: Set,
  get: Get,
  ensureSequence: (n: number) => CollatzResult
): Pick<CollatzState, TreeActionKeys> {
  return {
    buildTree: (root, depth) => {
      if (!isValidCollatzInput(root)) return;
      const state = get();
      const actualDepth = clamp(depth ?? state.treeDepth, 1, state.maxTreeDepth);
      const tree = buildReverseTree(root, actualDepth, state.maxTreeNodes);
      set({
        treeRoot: root,
        treeDepth: actualDepth,
        tree,
        flatTree: flattenTree(tree),
        treePath: null,
        treeParams: { depth: actualDepth, maxNodes: state.maxTreeNodes },
      });
    },

    selectTreeNode: (n) => {
      if (!isValidCollatzInput(n)) return;
      const result = ensureSequence(n);
      set({
        selectedNode: n,
        currentSequence: result,
        treePath: forwardPathToRoot(n, get().treeRoot),
      });
    },

    setTreeDepth: (depth) => set({ treeDepth: clamp(depth, 1, get().maxTreeDepth) }),

    setMaxTreeDepth: (depth) => {
      const maxTreeDepth = clamp(depth, 1, MAX_TREE_DEPTH);
      set({ maxTreeDepth, treeDepth: Math.min(get().treeDepth, maxTreeDepth) });
    },

    setMaxTreeNodes: (count) => set({ maxTreeNodes: clamp(count, MIN_TREE_NODES, MAX_TREE_NODES) }),

    clearTree: () => set({ tree: null, flatTree: null, treePath: null, treeParams: null }),
  };
}
