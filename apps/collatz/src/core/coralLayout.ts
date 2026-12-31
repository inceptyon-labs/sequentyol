/**
 * Turns a coral tree into positions: one unit per step, bending one way for
 * even values and the other way for odd ones.
 */

import type { CoralTree } from './coral';

export interface CoralLayout {
  readonly x: Float32Array;
  readonly y: Float32Array;
  /** Direction of the segment that arrives at each value, in radians */
  readonly heading: Float32Array;
}

export interface Box {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

/** Height over width of an A-series sheet in portrait. */
export const SHEET_RATIO = Math.SQRT2;

const RADIANS = Math.PI / 180;
const MAX_LEAN = 60;
const OUTLINE_BINS = 720;

export function layoutCoral(tree: CoralTree, evenDegrees: number, oddDegrees: number): CoralLayout {
  const size = tree.values.length;
  const x = new Float32Array(size);
  const y = new Float32Array(size);
  const heading = new Float32Array(size);
  const even = -evenDegrees * RADIANS;
  const odd = oddDegrees * RADIANS;

  for (let i = 1; i < size; i++) {
    const p = tree.parent[i] as number;
    const angle = (heading[p] as number) + ((tree.values[i] as number) % 2 === 0 ? even : odd);
    heading[i] = angle;
    x[i] = (x[p] as number) + Math.cos(angle);
    y[i] = (y[p] as number) + Math.sin(angle);
  }

  const turn = uprightTurn(x, y);
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  for (let i = 0; i < size; i++) {
    const px = x[i] as number;
    const py = y[i] as number;
    x[i] = px * cos - py * sin;
    y[i] = px * sin + py * cos;
    heading[i] = (heading[i] as number) + turn;
  }
  return { x, y, heading };
}

export function coralBounds({ x, y }: CoralLayout): Box {
  let [left, top, right, bottom] = [0, 0, 0, 0];
  for (let i = 0; i < x.length; i++) {
    left = Math.min(left, x[i] as number);
    right = Math.max(right, x[i] as number);
    top = Math.min(top, y[i] as number);
    bottom = Math.max(bottom, y[i] as number);
  }
  return { left, top, right, bottom };
}

/** Rotation that keeps 1 at the bottom and fills a portrait sheet as well as possible. */
function uprightTurn(x: Float32Array, y: Float32Array): number {
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < x.length; i++) {
    cx += (x[i] as number) / x.length;
    cy += (y[i] as number) / y.length;
  }

  // The furthest point in each direction is enough to measure the outline.
  const outline = new Int32Array(OUTLINE_BINS);
  const furthest = new Float32Array(OUTLINE_BINS);
  for (let i = 0; i < x.length; i++) {
    const dx = (x[i] as number) - cx;
    const dy = (y[i] as number) - cy;
    const bin = Math.min(OUTLINE_BINS - 1, Math.floor((Math.atan2(dy, dx) / Math.PI + 1) * (OUTLINE_BINS / 2)));
    const distance = dx * dx + dy * dy;
    if (distance >= (furthest[bin] as number)) {
      furthest[bin] = distance;
      outline[bin] = i;
    }
  }

  const upright = -Math.PI / 2 - Math.atan2(cy, cx);
  let best = upright;
  let bestScore = 0;
  for (let lean = -MAX_LEAN; lean <= MAX_LEAN; lean++) {
    const turn = upright + lean * RADIANS;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    let [left, top, right, bottom] = [0, 0, 0, 0];
    for (const i of outline) {
      const px = (x[i] as number) * cos - (y[i] as number) * sin;
      const py = (x[i] as number) * sin + (y[i] as number) * cos;
      left = Math.min(left, px);
      right = Math.max(right, px);
      top = Math.min(top, py);
      bottom = Math.max(bottom, py);
    }
    const score = (1 - Math.abs(lean) / 400) / Math.max(right - left, (bottom - top) / SHEET_RATIO, 1);
    if (score > bestScore) {
      bestScore = score;
      best = turn;
    }
  }
  return best;
}
