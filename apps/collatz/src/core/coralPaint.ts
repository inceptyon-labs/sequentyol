/**
 * Draws a coral. Fine twigs go first in shared paths, then each thick branch as
 * one tapered strand with a thin gap around it, so strands stay separate where
 * they crowd together.
 */

import type { CoralTree } from './coral';
import { coralBounds, type Box, type CoralLayout } from './coralLayout';

export interface CoralColors {
  readonly background: string;
  /** From the trunk out to the tips */
  readonly stops: readonly [string, string, string];
}

type Context = OffscreenCanvasRenderingContext2D;
type Point = readonly [x: number, y: number];

/** Widths are in thousandths of the frame. */
const TRUNK_WIDTH = 25;
const TWIG_WIDTH = 1.4;
const STRAND_WIDTH = 2;
const TIP_STEPS = 14;

/** Twigs share paths by colour, so they use few steps. Thick strands show every step and need many. */
const TWIG_COLORS = 48;
const STRAND_COLORS = 600;
/** Share of the greatest depth at which the last colour is reached */
const LAST_COLOR_AT = 0.8;
/** Twig widths come in this many steps per doubling, so equal ones can share a path. */
const WIDTH_STEPS = 6;
const CURVE_STEPS = 5;
const JOIN_STEPS = 2;

/** `t` runs from 0 at the trunk to 1 at the tips. */
function colorAt(t: number, stops: CoralColors['stops']): string {
  const [from, to] = t < 0.5 ? [stops[0], stops[1]] : [stops[1], stops[2]];
  const share = Math.round((t < 0.5 ? t : t - 0.5) * 2000) / 10;
  return `color-mix(in oklab, ${to} ${share}%, ${from})`;
}

function segmentWidths(tree: CoralTree): Float32Array {
  // Bigger corals get finer twigs, or the middle fills in solid.
  const twig = TWIG_WIDTH * Math.min(1.4, Math.max(0.5, (5000 / tree.starts) ** 0.3));
  return Float32Array.from(tree.traffic, (traffic, i) => {
    const tip = 0.45 + 0.55 * Math.min(1, (tree.reach[i] as number) / TIP_STEPS);
    return Math.max(twig * tip, TRUNK_WIDTH * (traffic / tree.starts) ** 0.4);
  });
}

/** At most two values lead to any value: the busier one continues the branch, the other starts a side branch. */
function splitBranches(tree: CoralTree): { readonly main: Int32Array; readonly side: Int32Array } {
  const main = new Int32Array(tree.parent.length);
  const side = new Int32Array(tree.parent.length);
  for (let i = 1; i < main.length; i++) {
    const p = tree.parent[i] as number;
    const current = main[p] as number;
    const busier = current === 0 || (tree.traffic[i] as number) > (tree.traffic[current] as number);
    side[p] = busier ? current : i;
    if (busier) main[p] = i;
  }
  return { main, side };
}

export function paintCoral(ctx: Context, tree: CoralTree, layout: CoralLayout, frame: Box, colors: CoralColors): void {
  const size = tree.values.length;
  const bounds = coralBounds(layout);
  const frameWidth = frame.right - frame.left;
  const frameHeight = frame.bottom - frame.top;
  const scale = Math.min(frameWidth / (bounds.right - bounds.left || 1), frameHeight / (bounds.bottom - bounds.top || 1));
  const originX = (frame.left + frame.right - scale * (bounds.left + bounds.right)) / 2;
  const originY = (frame.top + frame.bottom - scale * (bounds.top + bounds.bottom)) / 2;
  const unit = Math.min(frameWidth, frameHeight / Math.SQRT2) / 1000;

  const place = (i: number): Point => [
    originX + scale * (layout.x[i] as number),
    originY + scale * (layout.y[i] as number),
  ];
  /** Control points that leave the last segment and join this one without a corner. */
  const curve = (i: number): readonly [Point, Point, Point, Point] => {
    const p = tree.parent[i] as number;
    const from = place(p);
    const to = place(i);
    const start = layout.heading[p === 0 ? i : p] as number;
    const end = layout.heading[i] as number;
    const pull = scale * 0.36;
    return [
      from,
      [from[0] + pull * Math.cos(start), from[1] + pull * Math.sin(start)],
      [to[0] - pull * Math.cos(end), to[1] - pull * Math.sin(end)],
      to,
    ];
  };

  const deepest = tree.depth.reduce((a, b) => Math.max(a, b), 1);
  const colorStep = (depth: number, steps: number) =>
    Math.round(Math.min(1, depth / (deepest * LAST_COLOR_AT)) * steps);

  const widths = segmentWidths(tree);
  const { main, side } = splitBranches(tree);
  const twigs = new Map<number, Path2D>();
  const strands: number[] = [];
  for (let i = 1; i < size; i++) {
    const width = widths[i] as number;
    if (width >= STRAND_WIDTH) {
      if (main[tree.parent[i] as number] !== i || tree.parent[i] === 0) strands.push(i);
      continue;
    }
    const widthStep = Math.round(Math.log2(width) * WIDTH_STEPS) + 50;
    const key = widthStep * 100 + colorStep(tree.depth[i] as number, TWIG_COLORS);
    let path = twigs.get(key);
    if (!path) twigs.set(key, (path = new Path2D()));
    const [from, a, b, to] = curve(i);
    path.moveTo(from[0], from[1]);
    path.bezierCurveTo(a[0], a[1], b[0], b[1], to[0], to[1]);
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const key of [...twigs.keys()].sort((a, b) => a - b)) {
    ctx.lineWidth = 2 ** ((Math.floor(key / 100) - 50) / WIDTH_STEPS) * unit;
    ctx.strokeStyle = colorAt((key % 100) / TWIG_COLORS, colors.stops);
    ctx.stroke(twigs.get(key) as Path2D);
  }

  const palette = Array.from({ length: STRAND_COLORS + 1 }, (_, step) => colorAt(step / STRAND_COLORS, colors.stops));
  /** Colour part of the way along the segment that arrives at a value */
  const colorOf = (i: number, t: number) =>
    palette[colorStep((tree.depth[i] as number) - 1 + t, STRAND_COLORS)] as string;
  /** The gap around a branch would cut off whatever grows from it, so the joins are drawn again on top. */
  const joinSegments = (first: number): void => {
    for (let i = first, n = 0; i !== 0 && n < JOIN_STEPS; i = main[i] as number, n++) {
      strokeStrand(ctx, [curve(i)], [(widths[i] as number) * unit], 0, (_, t) => colorOf(i, t));
    }
  };

  strands.sort((a, b) => (widths[a] as number) - (widths[b] as number));
  for (const first of strands) {
    const members: number[] = [];
    for (let i = first; i !== 0 && (widths[i] as number) >= STRAND_WIDTH; i = main[i] as number) members.push(i);
    const smooth = members.map((_, k) => {
      const near = members.slice(Math.max(0, k - 4), k + 5);
      return (near.reduce((sum, i) => sum + (widths[i] as number), 0) / near.length) * unit;
    });
    const curves = members.map(curve);
    const gap = Math.min((smooth[0] as number) * 0.5, 2.2 * unit);
    strokeStrand(ctx, curves, smooth, gap, () => colors.background);
    for (const i of members) joinSegments(side[i] as number);
    joinSegments(main[members[members.length - 1] as number] as number);
    strokeStrand(ctx, curves, smooth, 0, (k, t) => colorOf(members[k] as number, t));
  }
}

function strokeStrand(
  ctx: Context,
  curves: readonly (readonly [Point, Point, Point, Point])[],
  widths: readonly number[],
  extra: number,
  colorOf: (segment: number, t: number) => string
): void {
  curves.forEach(([from, a, b, to], k) => {
    const width = widths[k] as number;
    const before = widths[k - 1] ?? width;
    let [x, y] = from;
    for (let step = 1; step <= CURVE_STEPS; step++) {
      const t = step / CURVE_STEPS;
      const s = 1 - t;
      const nextX = s * s * s * from[0] + 3 * s * s * t * a[0] + 3 * s * t * t * b[0] + t * t * t * to[0];
      const nextY = s * s * s * from[1] + 3 * s * s * t * a[1] + 3 * s * t * t * b[1] + t * t * t * to[1];
      ctx.strokeStyle = colorOf(k, t);
      ctx.lineWidth = before + (width - before) * t + extra;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nextX, nextY);
      ctx.stroke();
      x = nextX;
      y = nextY;
    }
  });
}
