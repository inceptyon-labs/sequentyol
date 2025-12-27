/**
 * Collatz sequence graph visualization using force-graph
 */

import { useEffect, useRef, useCallback, useMemo } from 'react';
import ForceGraph2D, { type ForceGraphMethods } from 'react-force-graph-2d';
import { useTheme } from '@sequentyol/ui';
import { useCollatzStore } from '../state/store';
import { getStoppingTimeClass, isStoppingTimeRecord, isPeakRecord } from '../core';

interface GraphNode {
  id: number;
  value: number;
  stoppingTime?: number;
  totalStoppingTime?: number;
  peak?: number;
  flags?: {
    inCycle?: boolean;
    isOne?: boolean;
    isStoppingTimeRecord?: boolean;
    isPeakRecord?: boolean;
  };
  x?: number;
  y?: number;
}

interface GraphLink {
  source: number | GraphNode;
  target: number | GraphNode;
}

export function CollatzGraphView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<ForceGraphMethods<GraphNode, GraphLink>>();
  const { themeColors } = useTheme();

  const graph = useCollatzStore((s) => s.graph);
  const selectedNode = useCollatzStore((s) => s.selectedNode);
  const highlightMode = useCollatzStore((s) => s.highlightMode);
  const showRecordHolders = useCollatzStore((s) => s.showRecordHolders);
  const selectNode = useCollatzStore((s) => s.selectNode);
  const computeSequence = useCollatzStore((s) => s.computeSequence);

  // Convert graph to force-graph format
  const graphData = useMemo(() => {
    const nodes: GraphNode[] = Array.from(graph.nodes.values()).map((node) => ({
      ...node,
      id: node.id,
    }));

    const links: GraphLink[] = graph.edges.map((edge) => ({
      source: edge.source,
      target: edge.target,
    }));

    return { nodes, links };
  }, [graph]);

  // Get node color based on highlight mode
  const getNodeColor = useCallback(
    (node: GraphNode): string => {
      // Cycle nodes (1, 2, 4)
      if (node.flags?.inCycle) {
        return themeColors.cycle;
      }

      // Record holders
      if (showRecordHolders) {
        if (node.flags?.isStoppingTimeRecord || isStoppingTimeRecord(node.value)) {
          return themeColors.accent;
        }
        if (node.flags?.isPeakRecord || isPeakRecord(node.value)) {
          return themeColors.perfect;
        }
      }

      // Highlight mode
      if (highlightMode === 'stoppingTime' && node.totalStoppingTime !== undefined) {
        const cls = getStoppingTimeClass(node.totalStoppingTime);
        switch (cls) {
          case 'quick':
            return themeColors.muted;
          case 'normal':
            return themeColors.primary;
          case 'long':
            return themeColors.accent;
          case 'very-long':
            return themeColors.aspiring;
          case 'record':
            return themeColors.perfect;
        }
      }

      if (highlightMode === 'peak' && node.peak !== undefined) {
        const ratio = Math.min(node.peak / 100000, 1);
        // Interpolate from muted to accent
        return ratio > 0.5 ? themeColors.accent : themeColors.primary;
      }

      return themeColors.primary;
    },
    [themeColors, highlightMode, showRecordHolders]
  );

  // Node size based on value (logarithmic)
  const getNodeSize = useCallback((node: GraphNode): number => {
    if (node.flags?.isOne) return 8;
    const base = 4;
    const scale = Math.log10(node.value + 1);
    return base + scale * 1.5;
  }, []);

  // Handle node click
  const handleNodeClick = useCallback(
    (node: GraphNode) => {
      selectNode(node.value);
      computeSequence(node.value);
    },
    [selectNode, computeSequence]
  );

  // Fit to view when graph changes significantly
  useEffect(() => {
    if (graphRef.current && graphData.nodes.length > 0) {
      setTimeout(() => {
        graphRef.current?.zoomToFit(400, 50);
      }, 100);
    }
  }, [graphData.nodes.length]);

  // Draw custom node
  const drawNode = useCallback(
    (node: GraphNode, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const size = getNodeSize(node);
      const color = getNodeColor(node);
      const isSelected = node.value === selectedNode;

      ctx.beginPath();
      ctx.arc(node.x ?? 0, node.y ?? 0, size, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();

      // Selection ring
      if (isSelected) {
        ctx.strokeStyle = themeColors.accent;
        ctx.lineWidth = 2 / globalScale;
        ctx.stroke();
      }

      // Record holder indicator
      if (showRecordHolders && (node.flags?.isStoppingTimeRecord || node.flags?.isPeakRecord)) {
        ctx.beginPath();
        ctx.arc(node.x ?? 0, node.y ?? 0, size + 3, 0, 2 * Math.PI);
        ctx.strokeStyle = themeColors.accent;
        ctx.lineWidth = 1 / globalScale;
        ctx.setLineDash([2, 2]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Label for selected or small graphs
      if (isSelected || graphData.nodes.length < 50 || globalScale > 1.5) {
        const fontSize = Math.max(10 / globalScale, 3);
        ctx.font = `${fontSize}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = themeColors.text;
        ctx.fillText(String(node.value), node.x ?? 0, (node.y ?? 0) + size + fontSize);
      }
    },
    [getNodeSize, getNodeColor, selectedNode, themeColors, showRecordHolders, graphData.nodes.length]
  );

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
        cooldownTime={3000}
      />
    </div>
  );
}
