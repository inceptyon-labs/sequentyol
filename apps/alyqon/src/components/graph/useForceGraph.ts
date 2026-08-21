/**
 * Owns the force-graph instance: creation, sizing, data sync, zoom-to-fit
 * timing, and teardown. Canvas callbacks read mutable state through refs so
 * the instance is configured once.
 */

import { useCallback, useEffect, useMemo, useRef } from 'react';
import ForceGraph from 'force-graph';
import { forceCollide, forceLink, forceManyBody } from 'd3-force';
import { useContainerSize } from '@sequentyol/ui';
import { drawNode, paintNodePointerArea } from './renderNode';
import {
  drawArrow,
  linkColor,
  linkCurvature,
  linkDistance,
  linkWidth,
  paintLinkPointerArea,
} from './renderLink';
import type { GraphData, GraphLink, GraphNode, RenderContext } from './types';
import { NODE_MIN_RADIUS, getNodeRadius } from './types';

type Instance = ForceGraph<GraphNode, GraphLink>;

const COOLDOWN_MS = 2000;

export interface GraphHandlers {
  onNodeClick: (node: GraphNode | null) => void;
  onNodeHover: (node: GraphNode | null) => void;
  onLinkClick: (link: GraphLink | null) => void;
  onLinkHover: (link: GraphLink | null) => void;
  onBackgroundClick: () => void;
}

export interface GraphControls {
  fit: () => void;
  zoomBy: (factor: number) => void;
  centerOn: (id: number) => void;
  requestRedraw: () => void;
}

interface Options {
  data: GraphData;
  addedCount: number;
  renderRef: React.MutableRefObject<RenderContext>;
  handlersRef: React.MutableRefObject<GraphHandlers>;
}

function configure(fg: Instance, renderRef: React.MutableRefObject<RenderContext>, handlersRef: React.MutableRefObject<GraphHandlers>): void {
  const rc = () => renderRef.current;
  fg.nodeId('id')
    .nodeRelSize(NODE_MIN_RADIUS)
    .nodeLabel(() => '')
    .nodeCanvasObjectMode(() => 'replace')
    .nodeCanvasObject((node, ctx, scale) => drawNode(node, ctx, scale, rc()))
    .nodePointerAreaPaint((node, color, ctx) => paintNodePointerArea(node, color, ctx))
    .linkCurvature((link) => linkCurvature(link))
    .linkColor((link) => linkColor(link, rc()))
    .linkWidth((link) => linkWidth(link, rc()))
    .linkDirectionalArrowLength((link) => (linkCurvature(link) > 0 ? 10 : 0))
    .linkDirectionalArrowRelPos(1)
    .linkCanvasObjectMode(() => 'after')
    .linkCanvasObject((link, ctx, scale) => drawArrow(link, ctx, scale, rc()))
    .linkPointerAreaPaint((link, color, ctx) => paintLinkPointerArea(link, color, ctx, rc()))
    .d3Force(
      'link',
      forceLink<GraphNode, GraphLink>()
        .id((d) => d.id)
        .distance((link) => linkDistance(link, rc()))
    )
    // Nodes must not overlap: keep a gap proportional to their drawn radius.
    .d3Force(
      'collide',
      forceCollide<GraphNode>()
        .radius((node) => getNodeRadius(node.data.value) + 6)
        .strength(0.9)
    )
    // Stronger repulsion than the default (-30) so chains fan out instead of balling up.
    .d3Force('charge', forceManyBody<GraphNode>().strength((node) => -40 * Math.max(2, getNodeRadius(node.data.value) / 2)).distanceMax(600))
    .d3AlphaDecay(0.02)
    .d3VelocityDecay(0.3)
    .cooldownTime(COOLDOWN_MS)
    .onNodeClick((node) => handlersRef.current.onNodeClick(node))
    .onNodeHover((node) => handlersRef.current.onNodeHover(node))
    .onLinkClick((link) => handlersRef.current.onLinkClick(link))
    .onLinkHover((link) => handlersRef.current.onLinkHover(link))
    .onBackgroundClick(() => handlersRef.current.onBackgroundClick());
}

export function useForceGraph({ data, addedCount, renderRef, handlersRef }: Options) {
  const { ref: containerRef, size } = useContainerSize<HTMLDivElement>();
  const hostRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<Instance | null>(null);
  const pendingFitRef = useRef(false);

  const fit = useCallback(() => {
    instanceRef.current?.zoomToFit(400, 50);
  }, []);

  // Create once; StrictMode double-invoke is handled by the destructor.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const fg: Instance = new ForceGraph<GraphNode, GraphLink>(host);
    configure(fg, renderRef, handlersRef);
    fg.backgroundColor(renderRef.current.colors.bg);
    fg.onEngineStop(() => {
      if (pendingFitRef.current) {
        pendingFitRef.current = false;
        fg.zoomToFit(400, 50);
      }
    });
    instanceRef.current = fg;
    return () => {
      fg._destructor();
      host.replaceChildren();
      instanceRef.current = null;
    };
  }, [renderRef, handlersRef]);

  // Sync data; fit once the simulation settles if nodes were added.
  // onEngineStop is the primary trigger; the timer is a fallback for
  // environments where the engine never reports stopping (throttled tabs).
  useEffect(() => {
    const fg = instanceRef.current;
    if (!fg) return;
    fg.graphData(data);
    if (addedCount === 0) return;
    pendingFitRef.current = true;
    const fallback = window.setTimeout(() => {
      if (!pendingFitRef.current) return;
      pendingFitRef.current = false;
      fg.zoomToFit(400, 50);
    }, COOLDOWN_MS + 400);
    return () => window.clearTimeout(fallback);
  }, [data, addedCount]);

  // Size to the container and re-fit on resize.
  useEffect(() => {
    const fg = instanceRef.current;
    if (!fg || size.width === 0 || size.height === 0) return;
    fg.width(size.width).height(size.height);
    if (renderRef.current.nodeCount > 0) fg.zoomToFit(0, 50);
  }, [size.width, size.height, renderRef]);

  const requestRedraw = useCallback(() => {
    const fg = instanceRef.current;
    if (!fg) return;
    fg.backgroundColor(renderRef.current.colors.bg);
    // Any render prop setter flags the canvas for redraw.
    fg.nodeRelSize(NODE_MIN_RADIUS);
  }, [renderRef]);

  const zoomBy = useCallback((factor: number) => {
    const fg = instanceRef.current;
    if (!fg) return;
    fg.zoom(fg.zoom() * factor, 300);
  }, []);

  const centerOn = useCallback(
    (id: number) => {
      const fg = instanceRef.current;
      const node = renderRef.current.nodeMap.get(id);
      if (!fg || !node) return;
      fg.centerAt(node.x ?? 0, node.y ?? 0, 500);
      fg.zoom(Math.max(fg.zoom(), 2), 500);
    },
    [renderRef]
  );

  const controls = useMemo<GraphControls>(
    () => ({ fit, zoomBy, centerOn, requestRedraw }),
    [fit, zoomBy, centerOn, requestRedraw]
  );
  return { containerRef, hostRef, size, controls };
}
