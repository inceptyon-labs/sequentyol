/**
 * Canvas rendering for nodes and their labels.
 */

import { hexToRgb, labelColorFor, rgba } from './colors';
import type { GraphNode, RenderContext } from './types';
import { getNodeRadius, isInView, visibilityFor } from './types';

const LABEL_MIN_SCREEN_PX = 9;
const LABEL_HIDE_BELOW_SCALE = 0.55;
const LABEL_FONT = 'monospace';
const SHADOW_NODE_LIMIT = 500;
/** Below this on-screen radius shading is invisible, so nodes are plain discs */
const FLAT_BELOW_PX = 5;
/** Label box plus padding, in screen pixels */
const LABEL_MARGIN_PX = 120;

let glyphWidth = 0;

/** Width of a monospace label at 1px, so frames do not call measureText per node. */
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

  const useShadows = rc.nodeCount <= SHADOW_NODE_LIMIT;
  const rgb = hexToRgb(node.color) ?? { r: 128, g: 128, b: 128 };

  ctx.save();
  ctx.globalAlpha = visibility;

  if (useShadows) {
    ctx.shadowColor = node.color;
    ctx.shadowBlur = isSelected || inBranch ? 25 : 12;
  }

  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, `rgb(${Math.min(255, rgb.r + 40)}, ${Math.min(255, rgb.g + 40)}, ${Math.min(255, rgb.b + 40)})`);
  gradient.addColorStop(0.7, node.color);
  gradient.addColorStop(1, `rgb(${Math.max(0, rgb.r - 20)}, ${Math.max(0, rgb.g - 20)}, ${Math.max(0, rgb.b - 20)})`);

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;

  if (isSelected) {
    ctx.strokeStyle = rc.colors.text;
    ctx.lineWidth = 4;
    ctx.stroke();
  } else if (rc.selectedId !== null && isConnected) {
    ctx.strokeStyle = node.color;
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (rc.selectedId === null) {
    ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.3)`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  if (inBranch) {
    if (useShadows) {
      ctx.shadowColor = rc.colors.accent;
      ctx.shadowBlur = 28;
    }
    ctx.beginPath();
    ctx.arc(x, y, radius + 5, 0, 2 * Math.PI);
    ctx.strokeStyle = rc.colors.accent;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.shadowBlur = 0;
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
