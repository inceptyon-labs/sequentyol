/**
 * Shared force-graph canvas: container sizing, fit/focus logic, custom node
 * painting, keyboard navigation. Both the forward graph and the reverse tree
 * render through this component.
 */

import { useCallback, useEffect, useMemo, useRef, type KeyboardEvent } from 'react';
import ForceGraph2D, { type ForceGraphMethods } from 'react-force-graph-2d';
import { useContainerSize, useTheme, type ThemeColors } from '@sequentyol/ui';
import type { FocusRequest } from '../../state/types';
import { paintNode, paintPointerArea } from './paint';
import type { GraphLink, GraphNeighbors, GraphNodeBase, NodeEmphasis } from './types';

export interface GraphCanvasProps<N extends GraphNodeBase> {
  readonly nodes: N[];
  readonly links: GraphLink<N>[];
  readonly selectedId: number | null;
  readonly focusRequest: FocusRequest | null;
  readonly colorFor: (node: N, colors: ThemeColors) => string;
  readonly sizeFor: (node: N) => number;
  readonly emphasisFor?: (node: N) => NodeEmphasis;
  readonly showLabel: (node: N, globalScale: number, nodeCount: number) => boolean;
  readonly neighborsOf: (id: number) => GraphNeighbors;
  readonly onSelect: (id: number) => void;
  readonly ariaLabel: string;
  readonly cooldownTime?: number;
}

const FIT_PADDING = 40;
/** Warm-up ticks run synchronously, so large graphs settle on screen instead of freezing the page. */
const WARMUP_TICKS = 50;
const WARMUP_NODE_LIMIT = 1000;
const replaceMode = (): 'replace' => 'replace';

export function GraphCanvas<N extends GraphNodeBase>({
  nodes,
  links,
  selectedId,
  focusRequest,
  colorFor,
  sizeFor,
  emphasisFor,
  showLabel,
  neighborsOf,
  onSelect,
  ariaLabel,
  cooldownTime = 3000,
}: GraphCanvasProps<N>) {
  const { ref: containerRef, size } = useContainerSize<HTMLDivElement>();
  const graphRef = useRef<ForceGraphMethods<N, GraphLink<N>>>();
  const { themeColors } = useTheme();

  const needsFit = useRef(true);
  const hasFitted = useRef(false);
  const pendingFocus = useRef<FocusRequest | null>(null);

  const graphData = useMemo(() => ({ nodes, links }), [nodes, links]);
  const nodeById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const nodeCount = nodes.length;

  // New data (not theme or selection) schedules a fit once the engine settles.
  const earlyFitDone = useRef(false);
  useEffect(() => {
    needsFit.current = true;
    earlyFitDone.current = false;
  }, [nodes]);

  // Instant fit on the first tick so the view is not zoomed in while the layout settles.
  const handleEngineTick = useCallback(() => {
    if (earlyFitDone.current || !needsFit.current || pendingFocus.current) return;
    earlyFitDone.current = true;
    graphRef.current?.zoomToFit(0, FIT_PADDING);
  }, []);

  const centerOn = useCallback(
    (id: number, zoomIn: boolean): boolean => {
      const fg = graphRef.current;
      const node = nodeById.get(id);
      if (!fg || !node || node.x === undefined || node.y === undefined) return false;
      fg.centerAt(node.x, node.y, 400);
      if (zoomIn) fg.zoom(Math.max(fg.zoom(), 2), 400);
      return true;
    },
    [nodeById]
  );

  // Focus requests apply immediately on a settled graph, otherwise after the engine stops.
  useEffect(() => {
    if (!focusRequest) return;
    pendingFocus.current = focusRequest;
    if (!needsFit.current && centerOn(focusRequest.id, true)) pendingFocus.current = null;
  }, [focusRequest, centerOn]);

  const handleEngineStop = useCallback(() => {
    const fg = graphRef.current;
    if (!fg || size.width === 0 || size.height === 0) return;
    const focus = pendingFocus.current;
    if (focus && centerOn(focus.id, true)) {
      pendingFocus.current = null;
      needsFit.current = false;
      hasFitted.current = true;
      return;
    }
    if (needsFit.current) {
      fg.zoomToFit(400, FIT_PADDING);
      needsFit.current = false;
      hasFitted.current = true;
    }
  }, [centerOn, size.width, size.height]);

  // Re-fit when the container changes size after the first fit.
  useEffect(() => {
    if (hasFitted.current && size.width > 0 && size.height > 0) {
      graphRef.current?.zoomToFit(200, FIT_PADDING);
    }
  }, [size.width, size.height]);

  const drawNode = useCallback(
    (node: N, ctx: CanvasRenderingContext2D, globalScale: number) => {
      paintNode(
        ctx,
        {
          x: node.x ?? 0,
          y: node.y ?? 0,
          size: sizeFor(node),
          color: colorFor(node, themeColors),
          selected: node.id === selectedId,
          selectionColor: themeColors.text,
          emphasis: emphasisFor?.(node) ?? null,
          emphasisColor: themeColors.accent,
          label: showLabel(node, globalScale, nodeCount) ? String(node.value) : undefined,
          labelColor: themeColors.text,
        },
        globalScale
      );
    },
    [sizeFor, colorFor, emphasisFor, showLabel, selectedId, themeColors, nodeCount]
  );

  const paintArea = useCallback(
    (node: N, color: string, ctx: CanvasRenderingContext2D) =>
      paintPointerArea(ctx, node.x ?? 0, node.y ?? 0, sizeFor(node), color),
    [sizeFor]
  );

  const linkColor = useCallback(() => themeColors.edge, [themeColors]);

  const pinNode = useCallback((node: N) => {
    node.fx = node.x;
    node.fy = node.y;
  }, []);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    let target: number | undefined;
    if (selectedId === null) {
      target = nodes[0]?.id;
    } else {
      const { next, prev } = neighborsOf(selectedId);
      target = e.key === 'ArrowRight' ? next : prev;
    }
    if (target === undefined) return;
    e.preventDefault();
    onSelect(target);
    centerOn(target, false);
  };

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="application"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className="w-full h-full bg-theme-bg outline-none focus-visible:ring-2 focus-visible:ring-theme-primary focus-visible:ring-inset"
    >
      {size.width > 0 && size.height > 0 && (
        <ForceGraph2D<N, GraphLink<N>>
          ref={graphRef}
          width={size.width}
          height={size.height}
          graphData={graphData}
          nodeId="id"
          nodeCanvasObject={drawNode}
          nodeCanvasObjectMode={replaceMode}
          nodePointerAreaPaint={paintArea}
          linkColor={linkColor}
          linkWidth={1}
          linkDirectionalArrowLength={4}
          linkDirectionalArrowRelPos={1}
          onNodeClick={(node) => onSelect(node.id)}
          onNodeDrag={pinNode}
          onNodeDragEnd={pinNode}
          onEngineTick={handleEngineTick}
          onEngineStop={handleEngineStop}
          enableNodeDrag={true}
          enablePanInteraction={true}
          enableZoomInteraction={true}
          backgroundColor={themeColors.bg}
          d3AlphaDecay={0.02}
          d3VelocityDecay={0.3}
          warmupTicks={nodeCount > WARMUP_NODE_LIMIT ? 0 : WARMUP_TICKS}
          cooldownTime={cooldownTime}
        />
      )}
    </div>
  );
}
