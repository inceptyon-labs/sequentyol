/**
 * Canvas rendering for nodes and the numbers inside them.
 */

import { labelColorFor } from './colors';
import { fontSizeInside, setLabelFont } from './renderLabels';
import type { GraphNode, RenderContext } from './types';
import { FLAT_BELOW_PX, getNodeRadius, isInView, visibilityFor } from './types';

/** Rings drawn around the disc */
const RING_MARGIN = 10;

export function drawNode(node: GraphNode, ctx: CanvasRenderingContext2D, globalScale: number, rc: RenderContext): void {
  const value = node.data.value;
  const x = node.x ?? 0;
  const y = node.y ?? 0;
  const radius = getNodeRadius(value);
  if (!isInView(rc.view, x, y, radius + RING_MARGIN)) return;

  const isSelected = rc.selectedId === node.id;
  const isHovered = rc.hoveredId === node.id;
  const isConnected = rc.selectedId === null || rc.connected.has(node.id);
  const inBranch = rc.branch?.nodes.has(node.id) ?? false;
  const visibility = visibilityFor(rc, isConnected, inBranch);
  const forceLabel = isSelected || isHovered;

  if (radius * globalScale < FLAT_BELOW_PX && !forceLabel && !inBranch) {
    ctx.globalAlpha = visibility;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = node.color;
    ctx.fill();
    ctx.globalAlpha = 1;
    return;
  }

  ctx.save();
  ctx.globalAlpha = visibility;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.fillStyle = node.color;
  ctx.fill();

  if (isSelected) {
    ctx.strokeStyle = rc.colors.text;
    ctx.lineWidth = 4;
    ctx.stroke();
  } else if (rc.selectedId !== null && isConnected) {
    ctx.strokeStyle = node.color;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  if (inBranch) {
    ctx.beginPath();
    ctx.arc(x, y, radius + 5, 0, 2 * Math.PI);
    ctx.strokeStyle = rc.colors.text;
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  if (node.data.flags?.capped) {
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(x, y, radius + 3, 0, 2 * Math.PI);
    ctx.strokeStyle = rc.colors.terminal;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (rc.showLabels || forceLabel) {
    const fontSize = fontSizeInside(ctx, node, radius, globalScale);
    if (fontSize !== null) {
      setLabelFont(ctx, fontSize);
      ctx.fillStyle = labelColorFor(node.color, rc.colors);
      ctx.fillText(node.label, x, y);
    }
  }

  ctx.restore();
}

export function paintNodePointerArea(node: GraphNode, color: string, ctx: CanvasRenderingContext2D): void {
  const radius = getNodeRadius(node.data.value) + 6;
  ctx.beginPath();
  ctx.arc(node.x ?? 0, node.y ?? 0, radius, 0, 2 * Math.PI);
  ctx.fillStyle = color;
  ctx.fill();
}
