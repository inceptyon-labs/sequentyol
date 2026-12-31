/**
 * Canvas rendering for nodes and their labels.
 */

import { labelColorFor, rgba } from './colors';
import type { GraphNode, RenderContext } from './types';
import { getNodeRadius, isInView, visibilityFor } from './types';

const LABEL_MIN_SCREEN_PX = 9;
export const LABEL_HIDE_BELOW_SCALE = 0.55;
const LABEL_FONT = '"Instrument Sans", sans-serif';
/** Below this on-screen radius a node is a plain disc, without rings or a label */
const FLAT_BELOW_PX = 5;
/** Label box plus padding, in screen pixels */
const LABEL_MARGIN_PX = 120;

let glyphWidth = 0;

/** Width of a label at 1px as if every character were a zero, so frames do not call measureText per node. */
function labelWidth(ctx: CanvasRenderingContext2D, label: string): number {
  if (glyphWidth === 0) {
    ctx.font = `100px ${LABEL_FONT}`;
    glyphWidth = ctx.measureText('0').width / 100;
  }
  return glyphWidth * label.length;
}

function fitLabelInside(ctx: CanvasRenderingContext2D, label: string, radius: number, minFont: number): number | null {
  const maxWidth = radius * 1.7;
  let fontSize = Math.max(minFont, radius * 0.9);
  const width = labelWidth(ctx, label) * fontSize;
  if (width > maxWidth) fontSize *= maxWidth / width;
  return fontSize >= minFont ? fontSize : null;
}

function drawLabelBelow(
  ctx: CanvasRenderingContext2D,
  label: string,
  x: number,
  y: number,
  radius: number,
  fontSize: number,
  rc: RenderContext
): void {
  const width = labelWidth(ctx, label) * fontSize;
  ctx.font = `${fontSize}px ${LABEL_FONT}`;
  const padX = fontSize * 0.4;
  const padY = fontSize * 0.2;
  const boxW = width + padX * 2;
  const boxH = fontSize + padY * 2;
  const top = y + radius + fontSize * 0.35;

  ctx.fillStyle = rgba(rc.colors.panelBg, 0.85);
  ctx.beginPath();
  ctx.roundRect(x - boxW / 2, top, boxW, boxH, fontSize * 0.3);
  ctx.fill();

  ctx.fillStyle = rc.colors.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, top + boxH / 2);
}

export function drawNode(node: GraphNode, ctx: CanvasRenderingContext2D, globalScale: number, rc: RenderContext): void {
  const value = node.data.value;
  const x = node.x ?? 0;
  const y = node.y ?? 0;
  const radius = getNodeRadius(value);
  if (!isInView(rc.view, x, y, radius + LABEL_MARGIN_PX / globalScale)) return;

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

  const labelsVisible = rc.showLabels && globalScale >= LABEL_HIDE_BELOW_SCALE;
  if (labelsVisible || forceLabel) {
    const { label } = node;
    const minFont = LABEL_MIN_SCREEN_PX / globalScale;
    const fontSize = fitLabelInside(ctx, label, radius, minFont);
    if (fontSize !== null) {
      ctx.font = `${fontSize}px ${LABEL_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = labelColorFor(node.color, rc.colors);
      ctx.fillText(label, x, y);
    } else {
      drawLabelBelow(ctx, label, x, y, radius, Math.max(minFont, 12 / globalScale), rc);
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
