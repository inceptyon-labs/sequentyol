/**
 * GraphView - Interactive force-directed graph of computed aliquot sequences
 */

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { useTheme } from '@sequentyol/ui';
import { useStore } from '../state/store';
import { buildIncoming, buildOutgoing } from '../state/reachability';
import { GraphToolbar } from './graph/GraphToolbar';
import { GraphTooltip } from './graph/GraphTooltip';
import { computeBranchFromEdge, connectedComponent, extractLinearChain } from './graph/traversal';
import type { BranchHighlight, GraphNode, RenderContext } from './graph/types';
import { endpointId } from './graph/types';
import { useForceGraph, type GraphHandlers } from './graph/useForceGraph';
import { useGraphData } from './graph/useGraphData';

interface HoverState {
  node: GraphNode;
  x: number;
  y: number;
}

export function GraphView() {
  const graph = useStore((s) => s.graph);
  const selectedNode = useStore((s) => s.selectedNode);
  const selectNode = useStore((s) => s.selectNode);
  const openModal = useStore((s) => s.openModal);
  const focusNode = useStore((s) => s.focusNode);
  const focusRequest = useStore((s) => s.focusRequest);
  const setHighlightedSequence = useStore((s) => s.setHighlightedSequence);
  const { themeColors } = useTheme();

  const { data, nodeMap, addedCount } = useGraphData(graph, themeColors);
  const { outgoing, incoming } = useMemo(
    () => ({ outgoing: buildOutgoing(graph.edges), incoming: buildIncoming(graph.edges) }),
    [graph]
  );

  const [hover, setHover] = useState<HoverState | null>(null);
  const [branch, setBranch] = useState<BranchHighlight | null>(null);
  const [showLabels, setShowLabels] = useState(true);
  const hoveredNodeRef = useRef<GraphNode | null>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const activeLinkKeyRef = useRef<string | null>(null);

  const connected = useMemo(
    () => (selectedNode ? connectedComponent(selectedNode.id, outgoing, incoming) : new Set<number>()),
    [selectedNode, outgoing, incoming]
  );

  const renderRef = useRef<RenderContext>({
    colors: themeColors,
    nodeMap,
    selectedId: null,
    hoveredId: null,
    connected,
    branch: null,
    showLabels: true,
    nodeCount: 0,
    view: null,
  });
  renderRef.current = {
    colors: themeColors,
    nodeMap,
    selectedId: selectedNode?.id ?? null,
    hoveredId: hover?.node.id ?? null,
    connected,
    branch,
    showLabels,
    nodeCount: data.nodes.length,
    view: renderRef.current.view,
  };

  const clearHighlight = () => {
    setBranch(null);
    setHighlightedSequence(null);
    activeLinkKeyRef.current = null;
  };

  const handlersRef = useRef<GraphHandlers>({
    onNodeClick: () => undefined,
    onNodeHover: () => undefined,
    onLinkClick: () => undefined,
    onLinkHover: () => undefined,
    onBackgroundClick: () => undefined,
  });
  handlersRef.current = {
    onNodeClick: (node) => {
      clearHighlight();
      if (!node) {
        selectNode(null);
        return;
      }
      selectNode(node.data);
      openModal();
    },
    onNodeHover: (node) => {
      hoveredNodeRef.current = node;
      setHover(node ? { node, x: mouseRef.current.x, y: mouseRef.current.y } : null);
    },
    onLinkClick: (link) => {
      if (!link) {
        clearHighlight();
        return;
      }
      const sourceId = endpointId(link.source);
      const targetId = endpointId(link.target);
      const key = `${sourceId}->${targetId}`;
      if (activeLinkKeyRef.current === key) {
        clearHighlight();
        return;
      }
      activeLinkKeyRef.current = key;
      setBranch(computeBranchFromEdge(sourceId, targetId, outgoing, incoming));
      const chain = extractLinearChain(sourceId, targetId, outgoing, incoming);
      setHighlightedSequence({ chain, length: chain.length });
    },
    onLinkHover: () => undefined,
    onBackgroundClick: () => {
      selectNode(null);
      clearHighlight();
    },
  };

  const { containerRef, hostRef, size, controls } = useForceGraph({ data, addedCount, renderRef, handlersRef });

  useEffect(() => {
    controls.requestRedraw();
  }, [controls, selectedNode, branch, hover, showLabels, themeColors]);

  useEffect(() => {
    if (focusRequest) controls.centerOn(focusRequest.id);
  }, [controls, focusRequest]);

  const onMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    mouseRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    const node = hoveredNodeRef.current;
    if (node) setHover({ node, x: mouseRef.current.x, y: mouseRef.current.y });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!selectedNode) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      const next = (event.key === 'ArrowRight' ? outgoing : incoming).get(selectedNode.id)?.[0];
      if (next !== undefined) focusNode(next);
      event.preventDefault();
    } else if (event.key === 'Enter') {
      openModal();
      event.preventDefault();
    } else if (event.key === 'Escape') {
      selectNode(null);
      clearHighlight();
    }
  };

  return (
    <div
      ref={containerRef}
      className="w-full flex-1 min-h-0 theme-graph-bg rounded-lg overflow-hidden relative"
      tabIndex={0}
      role="application"
      aria-label="Aliquot sequence graph. With a node selected, use the right and left arrow keys to follow the sequence and Enter to open details."
      onMouseMove={onMouseMove}
      onKeyDown={onKeyDown}
    >
      <div ref={hostRef} className="absolute inset-0" />

      <GraphToolbar
        onFit={controls.fit}
        onZoomIn={() => controls.zoomBy(1.4)}
        onZoomOut={() => controls.zoomBy(1 / 1.4)}
        showLabels={showLabels}
        onToggleLabels={() => setShowLabels((v) => !v)}
      />

      {data.nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <div className="text-6xl mb-4" aria-hidden="true">
              📊
            </div>
            <h2 className="text-xl font-bold mb-2 theme-heading">No Graph Data</h2>
            <p className="theme-muted">Enter a number and click Compute to visualize the aliquot sequence</p>
          </div>
        </div>
      )}

      {hover && (
        <GraphTooltip node={hover.node.data} x={hover.x} y={hover.y} containerWidth={size.width} containerHeight={size.height} />
      )}

      <div className="sr-only" aria-live="polite">
        {selectedNode ? `Selected ${selectedNode.value.toLocaleString()}` : ''}
      </div>
    </div>
  );
}
