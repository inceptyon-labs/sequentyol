/**
 * Draws the number next to each dot. Runs after all dots are drawn and skips
 * any label that would cover another label or a dot, so zooming in shows more.
 */

import { rgba } from './colors';
import type { GraphNode, RenderContext } from './types';
import { FLAT_BELOW_PX, getNodeRadius, isInView, visibilityFor } from './types';

const LABEL_FONT = '"Instrument Sans", sans-serif';
const LABEL_PX = 12;
const SMALLEST_LABEL_PX = 9;
const GAP_PX = 2;
const CELL_PX = 60;
/** Half the longest label, in screen pixels */
const LABEL_MARGIN_PX = 120;
/** With more dots than this in view there is no free space left to look for */
const MAX_TRIES = 1500;

interface Box {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

type Side = 'below' | 'right' | 'left' | 'above';
const SIDES: readonly Side[] = ['right', 'left', 'above'];

/** Side used in the last frame, tried again so labels do not jump around while dots move */
const lastSide = new WeakMap<GraphNode, Side>();

let digitWidth = 0;
let commaWidth = 0;

/** Width of a label at 1px, from the width of a zero and a comma, so frames do not call measureText per node. */
function labelWidth(ctx: CanvasRenderingContext2D, { label, data }: GraphNode): number {
  if (digitWidth === 0) {
    ctx.font = `100px ${LABEL_FONT}`;
    digitWidth = ctx.measureText('0').width / 100;
    commaWidth = ctx.measureText(',').width / 100;
  }
  const digits = data.value < 1 ? 1 : Math.floor(Math.log10(data.value)) + 1;
  return digitWidth * digits + commaWidth * (label.length - digits);
}

/** Font size at which the number fits inside its dot, or null when that would be too small to read. */
export function fontSizeInside(ctx: CanvasRenderingContext2D, node: GraphNode, radius: number, scale: number): number | null {
  if (radius * scale < FLAT_BELOW_PX) return null;
  const smallest = SMALLEST_LABEL_PX / scale;
  const size = Math.min(Math.max(smallest, radius * 0.9), (radius * 1.7) / labelWidth(ctx, node));
  return size >= smallest ? size : null;
}

export function setLabelFont(ctx: CanvasRenderingContext2D, size: number): void {
  ctx.font = `${size}px ${LABEL_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
}

export function drawLabels(ctx: CanvasRenderingContext2D, scale: number, rc: RenderContext): void {
  const forced: GraphNode[] = [];
  const near: GraphNode[] = [];
  const faded: GraphNode[] = [];
  const taken = new Taken(CELL_PX / scale);
  rc.nodeMap.forEach((node) => {
    const isForced = node.id === rc.hoveredId || node.id === rc.selectedId;
    if (!isForced && !rc.showLabels) return;
    const x = node.x ?? 0;
    const y = node.y ?? 0;
    const radius = getNodeRadius(node.data.value);
    if (!isInView(rc.view, x, y, radius + LABEL_MARGIN_PX / scale)) return;
    taken.add({ left: x - radius, top: y - radius, right: x + radius, bottom: y + radius });
    if (fontSizeInside(ctx, node, radius, scale) !== null) return;
    if (isForced) forced.push(node);
    else if (visibility(node, rc) === 1) near.push(node);
    else faded.push(node);
  });

  const font = LABEL_PX / scale;
  setLabelFont(ctx, font);
  for (const node of forced) drawLabel(ctx, node, boxFor(ctx, node, 'below', font), font, taken, rc);
  for (const node of [...near, ...faded].slice(0, MAX_TRIES)) {
    const side = freeSide(ctx, node, font, taken, GAP_PX / scale, rc);
    if (!side) continue;
    lastSide.set(node, side);
    drawLabel(ctx, node, boxFor(ctx, node, side, font), font, taken, rc);
  }
  ctx.globalAlpha = 1;
}

/** A label cut off by the edge of the screen would read as a different number, so it is left out. */
function freeSide(ctx: CanvasRenderingContext2D, node: GraphNode, font: number, taken: Taken, gap: number, { view }: RenderContext): Side | null {
  for (const side of ['below' as const, lastSide.get(node), ...SIDES]) {
    if (!side) continue;
    const box = boxFor(ctx, node, side, font);
    const onScreen = !view || (box.left >= view.left && box.right <= view.right && box.top >= view.top && box.bottom <= view.bottom);
    if (onScreen && taken.isFree(box, gap)) return side;
  }
  return null;
}

function visibility(node: GraphNode, rc: RenderContext): number {
  const isConnected = rc.selectedId === null || rc.connected.has(node.id);
  return visibilityFor(rc, isConnected, rc.branch?.nodes.has(node.id) ?? false);
}

function boxFor(ctx: CanvasRenderingContext2D, node: GraphNode, side: Side, font: number): Box {
  const halfWidth = (labelWidth(ctx, node) * font) / 2 + font * 0.4;
  const halfHeight = font * 0.7;
  const radius = getNodeRadius(node.data.value);
  const away = radius + font * 0.35;
  const x = (node.x ?? 0) + (side === 'right' ? away + halfWidth : side === 'left' ? -away - halfWidth : 0);
  const y = (node.y ?? 0) + (side === 'below' ? away + halfHeight : side === 'above' ? -away - halfHeight : 0);
  return { left: x - halfWidth, top: y - halfHeight, right: x + halfWidth, bottom: y + halfHeight };
}

function drawLabel(ctx: CanvasRenderingContext2D, node: GraphNode, box: Box, font: number, taken: Taken, rc: RenderContext): void {
  taken.add(box);
  ctx.globalAlpha = visibility(node, rc);
  ctx.fillStyle = rgba(rc.colors.panelBg, 0.85);
  ctx.beginPath();
  ctx.roundRect(box.left, box.top, box.right - box.left, box.bottom - box.top, font * 0.3);
  ctx.fill();
  ctx.fillStyle = rc.colors.text;
  ctx.fillText(node.label, (box.left + box.right) / 2, (box.top + box.bottom) / 2);
}

/** Areas already drawn on, by grid cell. */
class Taken {
  private readonly cells = new Map<number, Box[]>();

  constructor(private readonly cell: number) {}

  add(box: Box): void {
    this.visit(box, 0, (boxes) => {
      boxes.push(box);
      return true;
    });
  }

  isFree(box: Box, gap: number): boolean {
    return this.visit(box, gap, (boxes) =>
      boxes.every(
        (other) =>
          other.left >= box.right + gap || other.right <= box.left - gap || other.top >= box.bottom + gap || other.bottom <= box.top - gap
      )
    );
  }

  /** Stops and returns false as soon as the callback does. */
  private visit(box: Box, gap: number, callback: (boxes: Box[]) => boolean): boolean {
    const lastColumn = Math.floor((box.right + gap) / this.cell);
    const lastRow = Math.floor((box.bottom + gap) / this.cell);
    for (let column = Math.floor((box.left - gap) / this.cell); column <= lastColumn; column++) {
      for (let row = Math.floor((box.top - gap) / this.cell); row <= lastRow; row++) {
        const key = column * 65_536 + row;
        let boxes = this.cells.get(key);
        if (!boxes) {
          boxes = [];
          this.cells.set(key, boxes);
        }
        if (!callback(boxes)) return false;
      }
    }
    return true;
  }
}
