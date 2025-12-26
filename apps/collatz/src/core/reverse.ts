/**
 * Reverse Collatz - find predecessors (which numbers lead to N)
 */

export interface CollatzTreeNode {
  value: number;
  children: CollatzTreeNode[];
  depth: number;
}

/**
 * Find all numbers that lead to n in one step
 *
 * For any n, the predecessors are:
 * - 2n (always valid - if predecessor was even, n/2 = n means predecessor = 2n)
 * - (n-1)/3 if (n-1) is divisible by 3 AND (n-1)/3 is odd AND > 0
 *   (because 3k+1 = n means k = (n-1)/3, and k must be odd for 3k+1 rule)
 */
export function collatzPredecessors(n: number): number[] {
  const preds: number[] = [];

  // 2n is always a predecessor (even number that divides to n)
  preds.push(2 * n);

  // Check if there's an odd predecessor
  // If 3k + 1 = n, then k = (n-1)/3
  // k must be a positive odd integer
  if ((n - 1) % 3 === 0) {
    const oddPred = (n - 1) / 3;
    // Must be positive and odd (and not 1, since 1 has no odd predecessors in the forward direction)
    if (oddPred > 1 && oddPred % 2 === 1) {
      preds.push(oddPred);
    }
  }

  return preds;
}

/**
 * Build a reverse Collatz tree starting from a root value
 * Shows all numbers that eventually lead to the root
 */
export function buildReverseTree(
  root: number,
  maxDepth: number = 5,
  maxNodes: number = 500
): CollatzTreeNode {
  let nodeCount = 1;

  function buildNode(value: number, depth: number): CollatzTreeNode {
    const node: CollatzTreeNode = {
      value,
      children: [],
      depth,
    };

    if (depth >= maxDepth || nodeCount >= maxNodes) {
      return node;
    }

    const preds = collatzPredecessors(value);
    for (const pred of preds) {
      if (nodeCount >= maxNodes) break;
      nodeCount++;
      node.children.push(buildNode(pred, depth + 1));
    }

    return node;
  }

  return buildNode(root, 0);
}

/**
 * Flatten a tree into a list of nodes and edges for visualization
 */
export interface FlatTreeNode {
  id: number;
  value: number;
  depth: number;
}

export interface FlatTreeEdge {
  source: number;
  target: number;
}

export function flattenTree(tree: CollatzTreeNode): {
  nodes: FlatTreeNode[];
  edges: FlatTreeEdge[];
} {
  const nodes: FlatTreeNode[] = [];
  const edges: FlatTreeEdge[] = [];
  const seen = new Set<number>();

  function traverse(node: CollatzTreeNode, parentValue?: number): void {
    if (!seen.has(node.value)) {
      seen.add(node.value);
      nodes.push({
        id: node.value,
        value: node.value,
        depth: node.depth,
      });
    }

    if (parentValue !== undefined) {
      // Edge goes from predecessor to successor (reverse direction for visualization)
      edges.push({
        source: node.value,
        target: parentValue,
      });
    }

    for (const child of node.children) {
      traverse(child, node.value);
    }
  }

  traverse(tree);
  return { nodes, edges };
}
