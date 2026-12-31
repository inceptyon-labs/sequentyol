/**
 * Places a name beside each runner and moves names apart where they would overlap.
 */

export interface LabelRequest {
  readonly text: string;
  readonly width: number;
  /** The runner the label belongs to */
  readonly x: number;
  readonly y: number;
  /** A runner that has stopped may be named on its left; a moving one would make the name jump. */
  readonly still: boolean;
}

export interface PlacedLabel extends LabelRequest {
  readonly left: number;
  readonly top: number;
}

export const LABEL_HEIGHT = 16;
const OFFSET = 8;
/** Runners this close share one dot, so either may be named on either side. */
const SAME_SPOT = 4;

/** Results come back in the order of the requests. */
export function placeLabels(
  requests: readonly LabelRequest[],
  bounds: { readonly top: number; readonly right: number }
): PlacedLabel[] {
  // Working from the right, then from the bottom, keeps the lines to moved labels from crossing.
  const order = [...requests].sort((a, b) => Number(b.still) - Number(a.still) || (a.still ? b.x - a.x : b.y - a.y));
  const placed = new Map<LabelRequest, PlacedLabel>();

  for (const request of order) {
    const { x, y, width, still } = request;
    const rightSide = x + OFFSET;
    const leftSide = x - OFFSET - width;
    // A name that reaches across another runner looks like that runner's name.
    const coversRunner = (left: number) =>
      requests.some(
        (other) =>
          Math.abs(other.x - x) > SAME_SPOT &&
          Math.abs(other.y - y) < LABEL_HEIGHT * 2 &&
          other.x > left - OFFSET &&
          other.x < left + width + OFFSET
      );
    const both = coversRunner(rightSide) ? [leftSide, rightSide] : [rightSide, leftSide];
    const clear = both.filter((left) => !coversRunner(left));
    const sides =
      rightSide + width > bounds.right ? [leftSide] : !still ? [rightSide] : clear.length > 0 ? clear : both;
    const isFree = (left: number, top: number) =>
      [...placed.values()].every(
        (other) =>
          left > other.left + other.width + 4 ||
          other.left > left + width + 4 ||
          Math.abs(top - other.top) >= LABEL_HEIGHT
      );
    const wanted = Math.max(bounds.top, y - OFFSET - LABEL_HEIGHT);
    let spot = { left: sides[0] as number, top: wanted };
    search: for (const direction of [-2, 2]) {
      for (let top = wanted; direction > 0 ? top < wanted + 200 : top >= bounds.top; top += direction) {
        const left = sides.find((side) => isFree(side, top));
        if (left !== undefined) {
          spot = { left, top };
          break search;
        }
      }
    }
    placed.set(request, { ...request, ...spot });
  }
  return requests.map((request) => placed.get(request) as PlacedLabel);
}
