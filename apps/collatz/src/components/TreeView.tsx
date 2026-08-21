/**
 * Reverse Collatz tree: which numbers lead to the target
 */

import { useCallback, useEffect, useMemo } from 'react';
import type { ThemeColors } from '@sequentyol/ui';
import { useCollatzStore } from '../state/store';
import {
  collatzStep,
  treeDepthBands,
  treeNodeBucket,
  wouldOverflow,
  type FlatTreeNode,
} from '../core';
import { GraphCanvas } from './graph/GraphCanvas';
import { useStableGraphData } from './graph/useStableGraphData';
import type { GraphNodeBase, NodeEmphasis } from './graph/types';

const REBUILD_DEBOUNCE_MS = 150;
const EMPTY_EDGES: readonly { source: number; target: number }[] = [];
const EMPTY_NODES: readonly FlatTreeNode[] = [];

interface TreeNode extends GraphNodeBase {
  depth: number;
}

const toTreeNode = (n: FlatTreeNode): TreeNode => ({ id: n.id, value: n.value, depth: n.depth });

const sizeFor = (node: TreeNode): number => Math.max(5 - node.depth * 0.25, 2);

export function TreeView() {
  const flatTree = useCollatzStore((s) => s.flatTree);
  const treeRoot = useCollatzStore((s) => s.treeRoot);
  const treeDepth = useCollatzStore((s) => s.treeDepth);
  const treeParams = useCollatzStore((s) => s.treeParams);
  const maxTreeNodes = useCollatzStore((s) => s.maxTreeNodes);
  const treePath = useCollatzStore((s) => s.treePath);
  const selectedNode = useCollatzStore((s) => s.selectedNode);
  const focusRequest = useCollatzStore((s) => s.focusRequest);
  const selectTreeNode = useCollatzStore((s) => s.selectTreeNode);
  const buildTree = useCollatzStore((s) => s.buildTree);

  // Build a tree on first visit so the canvas is never empty.
  useEffect(() => {
    if (!flatTree) buildTree(treeRoot);
  }, [flatTree, treeRoot, buildTree]);

  // Rebuild (debounced) when the depth slider or node cap moves away from what was built.
  useEffect(() => {
    if (!treeParams) return;
    if (treeParams.depth === treeDepth && treeParams.maxNodes === maxTreeNodes) return;
    const timer = setTimeout(() => buildTree(treeRoot, treeDepth), REBUILD_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [treeParams, treeDepth, maxTreeNodes, treeRoot, buildTree]);

  const { nodes, links } = useStableGraphData(
    flatTree?.nodes ?? EMPTY_NODES,
    flatTree?.edges ?? EMPTY_EDGES,
    toTreeNode
  );
  const nodeIds = useMemo(() => new Set(nodes.map((n) => n.id)), [nodes]);
  const pathSet = useMemo(() => new Set(treePath ?? []), [treePath]);
  const bands = useMemo(() => treeDepthBands(treeParams?.depth ?? treeDepth), [treeParams, treeDepth]);

  const colorFor = useCallback(
    (node: TreeNode, colors: ThemeColors): string =>
      colors[treeNodeBucket(node.depth, node.id === treeRoot, pathSet.has(node.id), bands).colorKey],
    [treeRoot, pathSet, bands]
  );

  const emphasisFor = useCallback(
    (node: TreeNode): NodeEmphasis => (node.id === treeRoot ? 'ring' : null),
    [treeRoot]
  );

  const showLabel = useCallback(
    (node: TreeNode, globalScale: number): boolean =>
      node.id === treeRoot || node.depth <= 2 || globalScale > 1 || pathSet.has(node.id),
    [treeRoot, pathSet]
  );

  const neighborsOf = useCallback(
    (id: number) => {
      const next = wouldOverflow(id) ? undefined : collatzStep(id);
      return {
        next: next !== undefined && nodeIds.has(next) ? next : undefined,
        prev: flatTree?.edges.find((e) => e.target === id)?.source,
      };
    },
    [nodeIds, flatTree]
  );

  if (nodes.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-theme-bg">
        <p className="text-theme-muted">Enter a target number to see what leads to it</p>
      </div>
    );
  }

  return (
    <GraphCanvas<TreeNode>
      nodes={nodes}
      links={links}
      selectedId={selectedNode}
      focusRequest={focusRequest}
      colorFor={colorFor}
      sizeFor={sizeFor}
      emphasisFor={emphasisFor}
      showLabel={showLabel}
      neighborsOf={neighborsOf}
      onSelect={selectTreeNode}
      cooldownTime={2000}
      ariaLabel={`Reverse Collatz tree for ${treeRoot.toLocaleString()} with ${nodes.length} numbers. Arrow right steps toward the root, arrow left steps to a predecessor.`}
    />
  );
}
