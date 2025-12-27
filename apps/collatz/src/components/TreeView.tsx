/**
 * Reverse Collatz tree visualization
 * Shows which numbers lead to a given number
 */

import { useEffect, useRef, useCallback, useMemo } from 'react';
import ForceGraph2D, { type ForceGraphMethods } from 'react-force-graph-2d';
import { useTheme } from '@sequentyol/ui';
import { useCollatzStore } from '../state/store';

interface TreeNode {
  id: number;
  value: number;
  depth: number;
  x?: number;
  y?: number;
}

interface TreeLink {
  source: number | TreeNode;
  target: number | TreeNode;
}

export function TreeView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<ForceGraphMethods<TreeNode, TreeLink>>();
  const { themeColors } = useTheme();

  const flatTree = useCollatzStore((s) => s.flatTree);
  const treeRoot = useCollatzStore((s) => s.treeRoot);
  const treeDepth = useCollatzStore((s) => s.treeDepth);
  const selectNode = useCollatzStore((s) => s.selectNode);
  const computeSequence = useCollatzStore((s) => s.computeSequence);

  // Convert flat tree to force-graph format
  const graphData = useMemo(() => {
    if (!flatTree) {
      return { nodes: [], links: [] };
    }

    const nodes: TreeNode[] = flatTree.nodes.map((node) => ({
      ...node,
      id: node.id,
    }));

    const links: TreeLink[] = flatTree.edges.map((edge) => ({
      source: edge.source,
      target: edge.target,
    }));

    return { nodes, links };
  }, [flatTree]);

  // Color by depth
  const getNodeColor = useCallback(
    (node: TreeNode): string => {
      if (node.value === treeRoot) {
        return themeColors.accent;
      }

      // Gradient based on depth
      const depthRatio = node.depth / treeDepth;
      if (depthRatio < 0.25) return themeColors.primary;
      if (depthRatio < 0.5) return themeColors.accent;
      if (depthRatio < 0.75) return themeColors.aspiring;
      return themeColors.muted;
    },
    [themeColors, treeRoot, treeDepth]
  );

  // Node size
  const getNodeSize = useCallback((node: TreeNode): number => {
    const base = 5;
    const depthPenalty = node.depth * 0.5;
    return Math.max(base - depthPenalty, 2);
  }, []);

  // Handle node click - compute forward sequence
  const handleNodeClick = useCallback(
    (node: TreeNode) => {
      selectNode(node.value);
      computeSequence(node.value);
    },
    [selectNode, computeSequence]
  );

  // Fit to view when tree changes
  useEffect(() => {
    if (graphRef.current && graphData.nodes.length > 0) {
      setTimeout(() => {
        graphRef.current?.zoomToFit(400, 50);
      }, 100);
    }
  }, [graphData.nodes.length, treeRoot]);

  // Draw custom node
  const drawNode = useCallback(
    (node: TreeNode, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const size = getNodeSize(node);
      const color = getNodeColor(node);
      const isRoot = node.value === treeRoot;

      ctx.beginPath();
      ctx.arc(node.x ?? 0, node.y ?? 0, size, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();

      // Root highlight
      if (isRoot) {
        ctx.strokeStyle = themeColors.accent;
        ctx.lineWidth = 2 / globalScale;
        ctx.stroke();
      }

      // Labels
      const showLabel = isRoot || node.depth <= 2 || globalScale > 1;
      if (showLabel) {
        const fontSize = Math.max(10 / globalScale, 3);
        ctx.font = `${fontSize}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = themeColors.text;
        ctx.fillText(String(node.value), node.x ?? 0, (node.y ?? 0) + size + fontSize);
      }
    },
    [getNodeSize, getNodeColor, treeRoot, themeColors]
  );

  if (!flatTree || graphData.nodes.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[var(--bg)]">
        <p className="text-[var(--muted)]">
          Enter a number to see what leads to it
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full h-full bg-[var(--bg)]">
      <ForceGraph2D
        ref={graphRef}
        graphData={graphData}
        nodeId="id"
        nodeCanvasObject={drawNode}
        nodeCanvasObjectMode={() => 'replace'}
        nodePointerAreaPaint={(node, color, ctx) => {
          const size = getNodeSize(node);
          ctx.beginPath();
          ctx.arc(node.x ?? 0, node.y ?? 0, size + 5, 0, 2 * Math.PI);
          ctx.fillStyle = color;
          ctx.fill();
        }}
        linkColor={() => themeColors.edge}
        linkWidth={1}
        linkDirectionalArrowLength={4}
        linkDirectionalArrowRelPos={1}
        onNodeClick={handleNodeClick}
        onNodeDrag={(node) => {
          node.fx = node.x;
          node.fy = node.y;
        }}
        onNodeDragEnd={(node) => {
          node.fx = node.x;
          node.fy = node.y;
        }}
        enableNodeDrag={true}
        enablePanInteraction={true}
        enableZoomInteraction={true}
        backgroundColor={themeColors.bg}
        d3AlphaDecay={0.02}
        d3VelocityDecay={0.3}
        warmupTicks={50}
        cooldownTime={2000}
      />
    </div>
  );
}
