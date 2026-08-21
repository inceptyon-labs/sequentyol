/**
 * Canvas painting helpers shared by the force-graph views
 */

import type { NodeEmphasis } from './types';

export interface NodePaint {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly color: string;
  readonly selected: boolean;
  readonly selectionColor: string;
  readonly emphasis: NodeEmphasis;
  readonly emphasisColor: string;
  readonly label?: string;
  readonly labelColor: string;
}

export function paintNode(ctx: CanvasRenderingContext2D, p: NodePaint, globalScale: number): void {
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size, 0, 2 * Math.PI);
  ctx.fillStyle = p.color;
  ctx.fill();

  if (p.selected) {
    ctx.strokeStyle = p.selectionColor;
    ctx.lineWidth = 2.5 / globalScale;
    ctx.stroke();
  }

  if (p.emphasis) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size + 3, 0, 2 * Math.PI);
    ctx.strokeStyle = p.emphasisColor;
    ctx.lineWidth = 1 / globalScale;
    if (p.emphasis === 'dashed') ctx.setLineDash([2, 2]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (p.label !== undefined) {
    const fontSize = Math.max(10 / globalScale, 3);
    ctx.font = `${fontSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = p.labelColor;
    ctx.fillText(p.label, p.x, p.y + p.size + fontSize);
  }
}

/** Paints the hit-test area used by force-graph for hover, click and drag. */
export function paintPointerArea(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
): void {
  ctx.beginPath();
  ctx.arc(x, y, size + 5, 0, 2 * Math.PI);
  ctx.fillStyle = color;
  ctx.fill();
}
