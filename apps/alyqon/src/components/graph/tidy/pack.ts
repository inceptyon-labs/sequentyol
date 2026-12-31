/**
 * Arranges boxes of different sizes in rows, choosing the row width that lets
 * the whole arrangement be shown largest on the screen.
 */

import type { Point } from './space';

export interface Box {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export interface Screen {
  readonly width: number;
  readonly height: number;
}

interface Packed {
  /** How far to move each box, in the order given */
  readonly moves: Point[];
  readonly box: Box;
}

const GAP = 70;
const WIDTH_TRIES = 12;

export const boxWidth = (box: Box): number => box.right - box.left;
export const boxHeight = (box: Box): number => box.bottom - box.top;

/** Scale at which a box fills the screen. */
export function fitScale(box: Box, screen: Screen): number {
  return Math.min(screen.width / boxWidth(box), screen.height / boxHeight(box));
}

export function pack(boxes: readonly Box[], screen: Screen): Packed {
  const order = boxes.map((_, i) => i).sort((a, b) => boxHeight(at(boxes, b)) - boxHeight(at(boxes, a)) || a - b);
  const area = boxes.reduce((sum, box) => sum + (boxWidth(box) + GAP) * (boxHeight(box) + GAP), 0);
  const widest = Math.max(...boxes.map(boxWidth));
  let best: Packed | null = null;
  for (let i = 0; i < WIDTH_TRIES; i++) {
    const width = Math.max(widest, Math.sqrt((area * screen.width) / screen.height) * (0.7 + i * 0.12));
    const packed = fillRows(boxes, order, width);
    if (!best || fitScale(packed.box, screen) > fitScale(best.box, screen)) best = packed;
  }
  return best ?? { moves: [], box: { left: 0, top: 0, right: 1, bottom: 1 } };
}

/** Rows as high as their first box; smaller boxes stack in columns beside it. */
function fillRows(boxes: readonly Box[], order: readonly number[], maxWidth: number): Packed {
  const moves: Point[] = boxes.map(() => ({ x: 0, y: 0 }));
  let right = 0;
  let top = 0;
  let rowHeight = 0;
  let column = { left: 0, width: 0, filled: 0 };
  for (const index of order) {
    const box = at(boxes, index);
    const width = boxWidth(box);
    const height = boxHeight(box);
    const fitsBelow = column.filled > 0 && width <= column.width && column.filled + GAP + height <= rowHeight;
    if (!fitsBelow) {
      const left = rowHeight === 0 ? 0 : column.left + column.width + GAP;
      if (left > 0 && left + width > maxWidth) {
        top += rowHeight + GAP;
        rowHeight = 0;
        column = { left: 0, width, filled: 0 };
      } else {
        column = { left, width, filled: 0 };
      }
      rowHeight = Math.max(rowHeight, height);
    }
    const y = top + (column.filled > 0 ? column.filled + GAP : 0);
    moves[index] = { x: column.left + (column.width - width) / 2 - box.left, y: y - box.top };
    column.filled = y - top + height;
    right = Math.max(right, column.left + column.width);
  }
  return { moves, box: { left: 0, top: 0, right, bottom: top + rowHeight } };
}

function at(boxes: readonly Box[], index: number): Box {
  return boxes[index] ?? { left: 0, top: 0, right: 0, bottom: 0 };
}
