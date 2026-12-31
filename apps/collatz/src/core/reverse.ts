/**
 * Reverse Collatz - find predecessors (which numbers lead to N)
 */

import { collatzStep, wouldOverflow } from '@sequentyol/math';

export interface CollatzTreeNode {
  readonly value: number;
  readonly children: CollatzTreeNode[];
  readonly depth: number;
}

export const MAX_TREE_DEPTH = 20;
export const MAX_TREE_NODES = 2000;
export const MIN_TREE_NODES = 50;

/**
 * Find all numbers that lead to n in one step:
 * - 2n (always)
 * - (n-1)/3 when it is an odd integer greater than 1
 */
export function collatzPredecessors(n: number): number[] {
  const preds: number[] = [];

  const even = 2 * n;
  if (Number.isSafeInteger(even)) preds.push(even);

  if ((n - 1) % 3 === 0) {
    const oddPred = (n - 1) / 3;
    if (oddPred > 1 && oddPred % 2 === 1) preds.push(oddPred);
  }

  return preds;
}

/**
 * Build a reverse Collatz tree rooted at `root`, breadth-first so the node cap
 * fills every level evenly instead of starving the odd branch.
 */
export function buildReverseTree(
  root: number,
  maxDepth: number = 5,
  maxNodes: number = 500
): CollatzTreeNode {
  const rootNode: CollatzTreeNode = { value: root, children: [], depth: 0 };
  const queue: CollatzTreeNode[] = [rootNode];
  const seen = new Set<number>([root]);
  let count = 1;
  let head = 0;

  while (head < queue.length) {
    const node = queue[head];
    head++;
    if (!node || node.depth >= maxDepth) continue;

    for (const pred of collatzPredecessors(node.value)) {
      if (count >= maxNodes) return rootNode;
      if (seen.has(pred)) continue;
      seen.add(pred);
      count++;
      const child: CollatzTreeNode = { value: pred, children: [], depth: node.depth + 1 };
      node.children.push(child);
      queue.push(child);
    }
  }

  return rootNode;
}

/**
 * Forward path from `start` to `root` (inclusive) following the Collatz map.
 * Stops early at 1 or after `maxSteps` if the root is never reached.
 */
export function forwardPathToRoot(start: number, root: number, maxSteps: number = 10000): number[] {
  const path: number[] = [start];
  let current = start;
  let steps = 0;
  while (current !== root && current !== 1 && steps < maxSteps && !wouldOverflow(current)) {
    current = collatzStep(current);
    path.push(current);
    steps++;
  }
  return path;
}

export interface FlatTreeNode {
  readonly id: number;
  readonly value: number;
  readonly depth: number;
}

export interface FlatTreeEdge {
  readonly source: number;
  readonly target: number;
}

export interface FlatTree {
  readonly nodes: FlatTreeNode[];
  readonly edges: FlatTreeEdge[];
}

/** Flatten a tree into nodes and edges (edges point predecessor -> successor). */
export function flattenTree(tree: CollatzTreeNode): FlatTree {
  const nodes: FlatTreeNode[] = [];
  const edges: FlatTreeEdge[] = [];
  const seen = new Set<number>();

  function traverse(node: CollatzTreeNode, parentValue?: number): void {
    if (!seen.has(node.value)) {
      seen.add(node.value);
      nodes.push({ id: node.value, value: node.value, depth: node.depth });
    }
    if (parentValue !== undefined) {
      edges.push({ source: node.value, target: parentValue });
    }
    for (const child of node.children) traverse(child, node.value);
  }

  traverse(tree);
  return { nodes, edges };
}
