/** Grows and draws the coral off the main thread, for the screen and for print. */

import { buildCoralTree, type CoralShape, type CoralTree } from '../core/coral';
import { layoutCoral } from '../core/coralLayout';
import { paintCoral } from '../core/coralPaint';
import { POSTER_SIZES, SHEET_WIDTH_METRES, paintPoster, type PosterColors, type SheetSize } from '../core/coralPoster';
import { withPrintDensity } from '../core/pngDensity';

export type CoralRequest =
  | ({ readonly type: 'view'; readonly shape: CoralShape; readonly colors: PosterColors } & SheetSize)
  | { readonly type: 'poster'; readonly shape: CoralShape; readonly colors: PosterColors };

export type CoralResponse =
  | { readonly type: 'view'; readonly bitmap: ImageBitmap }
  | ({ readonly type: 'poster'; readonly blob: Blob } & SheetSize)
  | { readonly type: 'viewFailed' }
  | { readonly type: 'posterFailed' };

const VIEW_MARGIN = 0.05;

let tree: CoralTree | null = null;

function grow({ count, even, odd }: CoralShape) {
  if (tree?.starts !== count) tree = buildCoralTree(count);
  return { tree, layout: layoutCoral(tree, even, odd) };
}

/** Browsers that run out of canvas memory return an empty canvas instead of an error. */
function holdsPixels(ctx: OffscreenCanvasRenderingContext2D, { width, height }: SheetSize): boolean {
  ctx.fillStyle = 'black';
  ctx.fillRect(width - 1, height - 1, 1, 1);
  return ctx.getImageData(width - 1, height - 1, 1, 1).data[3] === 255;
}

async function drawPoster(shape: CoralShape, colors: PosterColors): Promise<CoralResponse> {
  for (const size of POSTER_SIZES) {
    try {
      const grown = grow(shape);
      const canvas = new OffscreenCanvas(size.width, size.height);
      const ctx = canvas.getContext('2d');
      if (!ctx || !holdsPixels(ctx, size)) continue;
      paintPoster(ctx, size, grown.tree, grown.layout, shape, colors);
      const png = await canvas.convertToBlob({ type: 'image/png' });
      return { type: 'poster', blob: await withPrintDensity(png, Math.round(size.width / SHEET_WIDTH_METRES)), ...size };
    } catch {
      // Too large for this browser; try the next size down.
    }
  }
  return { type: 'posterFailed' };
}

function drawView(shape: CoralShape, colors: PosterColors, { width, height }: SheetSize): CoralResponse {
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) return { type: 'viewFailed' };
  const grown = grow(shape);
  const margin = Math.min(width, height) * VIEW_MARGIN;
  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, width, height);
  paintCoral(
    ctx,
    grown.tree,
    grown.layout,
    { left: margin, top: margin, right: width - margin, bottom: height - margin },
    colors
  );
  return { type: 'view', bitmap: canvas.transferToImageBitmap() };
}

addEventListener('message', async ({ data }: MessageEvent<CoralRequest>) => {
  if (data.type === 'poster') {
    postMessage(await drawPoster(data.shape, data.colors));
    return;
  }
  // Always answer: the page waits for a reply before it sends the next view.
  let response: CoralResponse = { type: 'viewFailed' };
  try {
    response = drawView(data.shape, data.colors, data);
  } catch {
    // Out of canvas memory.
  }
  postMessage(response, { transfer: response.type === 'view' ? [response.bitmap] : [] });
});
