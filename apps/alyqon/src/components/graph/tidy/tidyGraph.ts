import type ForceGraph from 'force-graph';
import type { GraphLink, GraphNode } from '../types';
import { NODE_MIN_RADIUS, endpointId } from '../types';
import { MOVE_MS, moveNodes } from './moveNodes';
import { fitScale } from './pack';
import { tidyLayout } from './tidyLayout';

/** Free space around the graph, in pixels; the toolbar covers the top */
const PADDING = { top: 64, side: 36, bottom: 36 };
/** A few numbers would otherwise fill the whole screen */
const MAX_ZOOM = 2.5;

/** Moves the graph and the view to the tidy layout. Returns a function that stops the movement. */
export function tidyGraph(fg: ForceGraph<GraphNode, GraphLink>): () => void {
  const { nodes, links } = fg.graphData();
  const screen = {
    width: Math.max(1, fg.width() - PADDING.side * 2),
    height: Math.max(1, fg.height() - PADDING.top - PADDING.bottom),
  };
  const { positions, box } = tidyLayout(
    nodes.map((node) => node.id),
    links.map((link) => [endpointId(link.source), endpointId(link.target)] as const),
    screen
  );
  // Any render prop setter flags the canvas for redraw.
  const stop = moveNodes(nodes, positions, () => fg.nodeRelSize(NODE_MIN_RADIUS));
  const zoom = Math.min(MAX_ZOOM, fitScale(box, screen));
  fg.centerAt((box.left + box.right) / 2, (box.top + box.bottom) / 2 - (PADDING.top - PADDING.bottom) / 2 / zoom, MOVE_MS);
  fg.zoom(zoom, MOVE_MS);
  return stop;
}
