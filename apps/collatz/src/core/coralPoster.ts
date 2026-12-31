/**
 * Portrait print sheet: the coral inside even margins, with one small line of text below
 */

import type { CoralShape, CoralTree } from './coral';
import type { CoralLayout } from './coralLayout';
import { paintCoral, type CoralColors } from './coralPaint';

export interface PosterColors extends CoralColors {
  readonly caption: string;
}

export interface SheetSize {
  readonly width: number;
  readonly height: number;
}

/** Every sheet is meant for A3 paper, whatever its size in pixels. */
export const SHEET_WIDTH_METRES = 0.297;

/** A3 at 300 dpi, then smaller sheets for browsers that cannot hold an image that large. */
export const POSTER_SIZES: readonly SheetSize[] = [
  { width: 3508, height: 4961 },
  { width: 2480, height: 3508 },
  { width: 1754, height: 2480 },
];

const SIDE_MARGIN = 0.1;
const TOP_MARGIN = 0.085;
const BOTTOM_MARGIN = 0.115;
const CAPTION_AT = 0.945;

export function posterFileName({ count, even, odd }: CoralShape): string {
  return `collatz-coral-${count}-${even}-${odd}.png`;
}

export function paintPoster(
  ctx: OffscreenCanvasRenderingContext2D,
  { width, height }: SheetSize,
  tree: CoralTree,
  layout: CoralLayout,
  shape: CoralShape,
  colors: PosterColors
): void {
  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, width, height);
  const left = width * SIDE_MARGIN;
  const right = width - left;
  paintCoral(
    ctx,
    tree,
    layout,
    { left, right, top: height * TOP_MARGIN, bottom: height * (1 - BOTTOM_MARGIN) },
    colors
  );

  ctx.fillStyle = colors.caption;
  ctx.font = `${Math.round(width * 0.0112)}px system-ui, sans-serif`;
  ctx.letterSpacing = `${(width * 0.0006).toFixed(1)}px`;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillText(`Collatz paths from 1 to ${shape.count.toLocaleString()}`, left, height * CAPTION_AT);
  ctx.textAlign = 'right';
  ctx.fillText(`even ${shape.even}°, odd ${shape.odd}°  ·  collatz.sequentyol.com`, right, height * CAPTION_AT);
}
