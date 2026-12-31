/**
 * force-graph data shapes and the render context shared by canvas callbacks.
 */

import type { LinkObject, NodeObject } from 'force-graph';
import type { ThemeColors } from '@sequentyol/ui';
import type { ANode } from '../../core/graph';

export interface GraphNode extends NodeObject {
  id: number;
  data: ANode;
  color: string;
  /** Formatted value, cached because labels redraw every frame */
  label: string;
}

export interface GraphLink extends LinkObject<GraphNode> {
  /** force-graph swaps these from ids to node objects once the data is loaded */
  source: number | GraphNode;
  target: number | GraphNode;
  key: string;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

export interface BranchHighlight {
  nodes: Set<number>;
  links: Set<string>;
}

/** Mutable snapshot of everything the canvas callbacks need; read through a ref. */
export interface RenderContext {
  colors: ThemeColors;
  nodeMap: Map<number, GraphNode>;
  selectedId: number | null;
  hoveredId: number | null;
  connected: Set<number>;
  branch: BranchHighlight | null;
  showLabels: boolean;
  nodeCount: number;
  /** Visible area in graph coordinates, refreshed before each frame */
  view: ViewBounds | null;
}

export interface ViewBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export function isInView(view: ViewBounds | null, x: number, y: number, margin: number): boolean {
  if (!view) return true;
  return x + margin >= view.left && x - margin <= view.right && y + margin >= view.top && y - margin <= view.bottom;
}

export const NODE_BASE_RADIUS = 8;
export const NODE_MIN_RADIUS = 6;
export const NODE_MAX_RADIUS = 26;
/** Below this on-screen radius a node is a plain disc, without rings or a number inside */
export const FLAT_BELOW_PX = 5;
const NODE_RADIUS_GROWTH = 3;

export function endpointId(endpoint: number | string | GraphNode | undefined): number {
  if (typeof endpoint === 'object') return endpoint.id;
  return typeof endpoint === 'number' ? endpoint : Number(endpoint);
}

export function getNodeRadius(value: number): number {
  const magnitude = Math.log10(Math.max(1, Math.abs(value)));
  const radius = NODE_BASE_RADIUS + magnitude * NODE_RADIUS_GROWTH;
  return Math.max(NODE_MIN_RADIUS, Math.min(NODE_MAX_RADIUS, radius));
}

/** Opacity applied to an element given the selection / branch highlight state. */
export function visibilityFor(rc: RenderContext, isConnected: boolean, inBranch: boolean): number {
  let visibility = rc.selectedId !== null && !isConnected ? 0.2 : 1;
  if (rc.branch) visibility *= inBranch ? 1 : 0.25;
  return visibility;
}
