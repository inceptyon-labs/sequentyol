/**
 * Owns the force-graph instance: creation, sizing, data sync, zoom-to-fit
 * timing, and teardown. Canvas callbacks read mutable state through refs so
 * the instance is configured once.
 */

import { useCallback, useEffect, useMemo, useRef } from 'react';
import ForceGraph from 'force-graph';
import { forceCollide, forceLink, forceManyBody } from 'd3-force';
import { useContainerSize } from '@sequentyol/ui';
import { buildOverview, drawOverview, OVERVIEW_BELOW_SCALE, type Overview } from './overview';
import { applyRadialLayout, RADIAL_LAYOUT_ABOVE } from './radialLayout';
import { drawLabels } from './renderLabels';
import { drawNode, paintNodePointerArea } from './renderNode';
import {
  drawArrow,
  linkColor,
  linkCurvature,
  linkDistance,
  linkWidth,
  paintLinkPointerArea,
} from './renderLink';
import { tidyGraph } from './tidy/tidyGraph';
import type { GraphData, GraphLink, GraphNode, RenderContext } from './types';
import { NODE_MAX_RADIUS, NODE_MIN_RADIUS, endpointId, getNodeRadius, isInView } from './types';

type Instance = ForceGraph<GraphNode, GraphLink>;

const COOLDOWN_MS = 2000;
const FIT_PADDING = 50;

export interface GraphHandlers {
  onNodeClick: (node: GraphNode | null) => void;
  onNodeHover: (node: GraphNode | null) => void;
  onLinkClick: (link: GraphLink | null) => void;
  onLinkHover: (link: GraphLink | null) => void;
  onBackgroundClick: () => void;
}

export interface GraphControls {
  fit: () => void;
  tidy: () => void;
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

/** Set while the graph uses the static radial layout; null while it is simulated. */
type OverviewRef = React.MutableRefObject<Overview | null>;

function configure(
  fg: Instance,
  renderRef: React.MutableRefObject<RenderContext>,
  handlersRef: React.MutableRefObject<GraphHandlers>,
  overviewRef: OverviewRef
): void {
  const rc = () => renderRef.current;
  let zoomedOut = false;
  const nodeVisible = (node: GraphNode) =>
    !overviewRef.current || (!zoomedOut && isInView(rc().view, node.x ?? 0, node.y ?? 0, NODE_MAX_RADIUS * 4));
  const endVisible = (end: number | GraphNode) => {
    const node = rc().nodeMap.get(endpointId(end));
    return !!node && nodeVisible(node);
  };

  fg.onRenderFramePre((ctx, scale) => {
    const overview = overviewRef.current;
    zoomedOut = scale < OVERVIEW_BELOW_SCALE;
    if (overview && zoomedOut) drawOverview(ctx, scale, overview);
    const topLeft = fg.screen2GraphCoords(0, 0);
    const bottomRight = fg.screen2GraphCoords(fg.width(), fg.height());
    rc().view = { left: topLeft.x, top: topLeft.y, right: bottomRight.x, bottom: bottomRight.y };
  })
    .onRenderFramePost((ctx, scale) => drawLabels(ctx, scale, rc()))
    .nodeVisibility(nodeVisible)
    .linkVisibility((link) => !overviewRef.current || endVisible(link.source) || endVisible(link.target))
    .nodeId('id')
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
    // The default limit is too close to fit a large radial layout on a phone.
    .minZoom(0.001)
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
  const pendingFocusRef = useRef<number | null>(null);
  const overviewRef = useRef<Overview | null>(null);
  /** Set once the graph was tidied, so numbers added later are tidied too */
  const tidiedRef = useRef(false);
  const stopMoveRef = useRef<() => void>(() => undefined);

  const fit = useCallback(() => {
    instanceRef.current?.zoomToFit(400, FIT_PADDING);
  }, []);

  const centerOn = useCallback(
    (id: number) => {
      const fg = instanceRef.current;
      const node = renderRef.current.nodeMap.get(id);
      if (!fg || !node) return;
      if (pendingFitRef.current) pendingFocusRef.current = id;
      fg.centerAt(node.x ?? 0, node.y ?? 0, 500);
      fg.zoom(Math.max(fg.zoom(), 2), 500);
    },
    [renderRef]
  );

  const tidy = useCallback(() => {
    const fg = instanceRef.current;
    if (!fg || overviewRef.current) return;
    tidiedRef.current = true;
    pendingFitRef.current = false;
    stopMoveRef.current();
    stopMoveRef.current = tidyGraph(fg);
  }, []);

  // A focused node would be lost in the overview of a large graph, so stay on it there.
  const settle = useCallback(() => {
    if (!pendingFitRef.current) return;
    pendingFitRef.current = false;
    const focused = pendingFocusRef.current;
    pendingFocusRef.current = null;
    if (overviewRef.current && focused !== null) centerOn(focused);
    else instanceRef.current?.zoomToFit(400, FIT_PADDING);
  }, [centerOn]);

  // Create once; StrictMode double-invoke is handled by the destructor.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const fg: Instance = new ForceGraph<GraphNode, GraphLink>(host);
    configure(fg, renderRef, handlersRef, overviewRef);
    fg.backgroundColor(renderRef.current.colors.bg);
    fg.onEngineStop(settle);
    instanceRef.current = fg;
    return () => {
      stopMoveRef.current();
      fg._destructor();
      host.replaceChildren();
      instanceRef.current = null;
    };
  }, [renderRef, handlersRef, settle]);

  // Sync data; fit once the simulation settles if nodes were added.
  // onEngineStop is the primary trigger; the timer is a fallback for
  // environments where the engine never reports stopping (throttled tabs).
  useEffect(() => {
    const fg = instanceRef.current;
    if (!fg) return;
    const isLarge = data.nodes.length > RADIAL_LAYOUT_ABOVE;
    if (isLarge) {
      stopMoveRef.current();
      applyRadialLayout(data);
    }
    overviewRef.current = isLarge ? buildOverview(data, renderRef.current.nodeMap, renderRef.current.colors) : null;
    // Dragging would restart the simulation the static layout avoids.
    fg.cooldownTicks(isLarge ? 0 : Infinity).enableNodeDrag(!isLarge);
    fg.graphData(data);
    if (addedCount === 0) return;
    if (tidiedRef.current && !isLarge) {
      tidy();
      return;
    }
    pendingFitRef.current = true;
    const fallback = window.setTimeout(settle, COOLDOWN_MS + 400);
    return () => window.clearTimeout(fallback);
  }, [data, addedCount, renderRef, settle, tidy]);

  // Size to the container and re-fit on resize.
  useEffect(() => {
    const fg = instanceRef.current;
    if (!fg || size.width === 0 || size.height === 0) return;
    fg.width(size.width).height(size.height);
    if (renderRef.current.nodeCount > 0) fg.zoomToFit(0, FIT_PADDING);
  }, [size.width, size.height, renderRef]);

  const requestRedraw = useCallback(() => {
    const fg = instanceRef.current;
    if (!fg) return;
    const { colors, nodeMap } = renderRef.current;
    fg.backgroundColor(colors.bg);
    if (overviewRef.current && overviewRef.current.colors !== colors) {
      overviewRef.current = buildOverview(fg.graphData(), nodeMap, colors);
    }
    // Any render prop setter flags the canvas for redraw.
    fg.nodeRelSize(NODE_MIN_RADIUS);
  }, [renderRef]);

  const zoomBy = useCallback((factor: number) => {
    const fg = instanceRef.current;
    if (!fg) return;
    fg.zoom(fg.zoom() * factor, 300);
  }, []);

  const controls = useMemo<GraphControls>(
    () => ({ fit, tidy, zoomBy, centerOn, requestRedraw }),
    [fit, tidy, zoomBy, centerOn, requestRedraw]
  );
  return { containerRef, hostRef, size, controls };
}
