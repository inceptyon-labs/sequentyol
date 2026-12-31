/**
 * Canvas rendering and styling for links (edges + arrow heads).
 */

import { edgeKey } from '../../core/graph';
import { rgba } from './colors';
import type { GraphLink, GraphNode, RenderContext } from './types';
import { NODE_MAX_RADIUS, NODE_MIN_RADIUS, endpointId, getNodeRadius, isInView, visibilityFor } from './types';

const SHADOW_NODE_LIMIT = 500;
/** Arrow heads keep a fixed screen size, so a zoomed-out large graph is all arrows */
const ARROW_NODE_LIMIT = 1500;
const ARROW_HIDE_BELOW_SCALE = 0.25;
const ARROW_SCREEN_PX = 16;

interface LinkInfo {
  sourceId: number;
  targetId: number;
  source: GraphNode | undefined;
  target: GraphNode | undefined;
  key: string;
  inBranch: boolean;
  isConnected: boolean;
  isAmicable: boolean;
  isSociable: boolean;
}

function resolveEndpoint(endpoint: number | GraphNode, rc: RenderContext): GraphNode | undefined {
  return typeof endpoint === 'object' ? endpoint : rc.nodeMap.get(endpoint);
}

export function linkInfo(link: GraphLink, rc: RenderContext): LinkInfo {
  const sourceId = endpointId(link.source);
  const targetId = endpointId(link.target);
  const source = resolveEndpoint(link.source, rc);
  const target = resolveEndpoint(link.target, rc);
  const key = link.key || edgeKey(sourceId, targetId);
  const sourceFlags = source?.data.flags;
  const targetFlags = target?.data.flags;
  return {
    sourceId,
    targetId,
    source,
    target,
    key,
    inBranch: rc.branch?.links.has(key) ?? false,
    isConnected: rc.selectedId === null || (rc.connected.has(sourceId) && rc.connected.has(targetId)),
    isAmicable: !!sourceFlags?.amicable && !!targetFlags?.amicable,
    isSociable: !!sourceFlags?.sociable && !!targetFlags?.sociable,
  };
}

function baseColor(info: LinkInfo, rc: RenderContext): string {
  if (info.inBranch) return rc.colors.accent;
  if (info.isAmicable) return rc.colors.amicable;
  if (info.isSociable) return rc.colors.sociable;
  return rc.colors.edge;
}

export function linkColor(link: GraphLink, rc: RenderContext): string {
  const info = linkInfo(link, rc);
  return rgba(baseColor(info, rc), visibilityFor(rc, info.isConnected, info.inBranch));
}

export function linkWidth(link: GraphLink, rc: RenderContext): number {
  const info = linkInfo(link, rc);
  if (info.isAmicable || info.isSociable) return 5;
  if (info.inBranch) return 4;
  return info.isConnected ? 2 : 1.5;
}

export function linkDistance(link: GraphLink, rc: RenderContext): number {
  const info = linkInfo(link, rc);
  const radiusOf = (node: GraphNode | undefined) => (node ? getNodeRadius(node.data.value) : NODE_MIN_RADIUS);
  const span = radiusOf(info.source) + radiusOf(info.target);
  if (info.isSociable) return 300;
  if (info.isAmicable) return 250;
  return Math.max(80, span + 40);
}

export function linkCurvature(link: GraphLink): number {
  return endpointId(link.source) === endpointId(link.target) ? 0.5 : 0;
}

/** Arrow heads are drawn in screen-constant size; self-loops use the library arrow. */
export function drawArrow(link: GraphLink, ctx: CanvasRenderingContext2D, globalScale: number, rc: RenderContext): void {
  if (rc.nodeCount > ARROW_NODE_LIMIT && globalScale < ARROW_HIDE_BELOW_SCALE) return;
  const end = resolveEndpoint(link.target, rc);
  if (end && !isInView(rc.view, end.x ?? 0, end.y ?? 0, NODE_MAX_RADIUS + ARROW_SCREEN_PX / globalScale)) return;

  const info = linkInfo(link, rc);
  if (info.sourceId === info.targetId || !info.source || !info.target) return;

  const sx = info.source.x ?? 0;
  const sy = info.source.y ?? 0;
  const tx = info.target.x ?? 0;
  const ty = info.target.y ?? 0;
  const targetRadius = getNodeRadius(info.target.data.value);

  const angle = Math.atan2(ty - sy, tx - sx);
  const tipX = tx - Math.cos(angle) * targetRadius;
  const tipY = ty - Math.sin(angle) * targetRadius;
  const screenSize = info.isAmicable || info.isSociable ? ARROW_SCREEN_PX : info.inBranch ? 13 : 11;
  const size = screenSize / globalScale;
  const color = baseColor(info, rc);

  ctx.save();
  ctx.globalAlpha = visibilityFor(rc, info.isConnected, info.inBranch);
  if (rc.nodeCount <= SHADOW_NODE_LIMIT && (info.inBranch || info.isAmicable || info.isSociable)) {
    ctx.shadowColor = color;
    ctx.shadowBlur = info.inBranch ? 15 : 20;
  }
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(tipX - size * Math.cos(angle - Math.PI / 6), tipY - size * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(tipX - size * Math.cos(angle + Math.PI / 6), tipY - size * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export function paintLinkPointerArea(link: GraphLink, color: string, ctx: CanvasRenderingContext2D, rc: RenderContext): void {
  const source = resolveEndpoint(link.source, rc);
  const target = resolveEndpoint(link.target, rc);
  if (!source || !target) return;
  ctx.beginPath();
  ctx.moveTo(source.x ?? 0, source.y ?? 0);
  ctx.lineTo(target.x ?? 0, target.y ?? 0);
  ctx.strokeStyle = color;
  ctx.lineWidth = 15;
  ctx.stroke();
}
