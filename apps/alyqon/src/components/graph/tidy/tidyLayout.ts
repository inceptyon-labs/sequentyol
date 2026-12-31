/**
 * Works out a position for every number so that no two overlap and no lines
 * cross, sized for the screen it is shown on.
 */

import { getNodeRadius } from '../types';
import { buildGroups, type Group } from './forest';
import { fitScale, pack, type Box, type Screen } from './pack';
import { labelSpace } from './labelSpace';
import type { Point, Size } from './space';
import { placeGroup, type SpiralShape } from './spiral';

export interface TidyLayout {
  readonly positions: Map<number, Point>;
  readonly box: Box;
}

const SHAPES = [60, 80].flatMap((step) => [1, 2.5, Infinity].map((spread) => ({ step, spread })));
/** One shape is enough for a crowded graph, and it is quick */
const SINGLE_SHAPE_ABOVE = 1500;
/** Labels keep their size on screen, so they need more room the further the view is zoomed out */
/** Room for every label would make the dots too small below this zoom */
const MIN_LABEL_ZOOM = 0.55;
const LABEL_SCALES = [0.9, 0.8, 0.72, 0.65, 0.6];

export function tidyLayout(
  ids: readonly number[],
  edges: readonly (readonly [number, number])[],
  screen: Screen
): TidyLayout {
  const groups = buildGroups(ids, edges);
  const aspect = Math.max(0.8, Math.min(1.5, screen.width / screen.height));
  const shapes = (ids.length > SINGLE_SHAPE_ABOVE ? SHAPES.slice(4, 5) : SHAPES).map((shape) => ({ ...shape, aspect }));
  let best = layoutAt(groups, 1, shapes, screen);
  let bestRoom = fitScale(best.box, screen);
  for (const labelScale of LABEL_SCALES) {
    if (bestRoom >= 1) break;
    const layout = layoutAt(groups, labelScale, shapes, screen);
    const scale = fitScale(layout.box, screen);
    if (scale < MIN_LABEL_ZOOM) break;
    if (scale / labelScale > bestRoom) {
      best = layout;
      bestRoom = scale / labelScale;
    }
  }
  return best;
}

function layoutAt(groups: readonly Group[], labelScale: number, shapes: readonly SpiralShape[], screen: Screen): TidyLayout {
  const sizes = new Map<number, Size>();
  const sizeOf = (id: number): Size => {
    let size = sizes.get(id);
    if (!size) {
      size = labelSpace(id.toLocaleString(), getNodeRadius(id), labelScale);
      sizes.set(id, size);
    }
    return size;
  };

  const placed = groups.map((group) => {
    let best: { points: Map<number, Point>; box: Box; cost: number } | null = null;
    for (const shape of shapes) {
      const points = placeGroup(group, sizeOf, shape);
      if (!points) continue;
      const box = boxAround(points, sizeOf);
      const cost = 1 / fitScale(box, screen);
      if (!best || cost < best.cost) best = { points, box, cost };
    }
    return best ?? { points: new Map<number, Point>(), box: { left: 0, top: 0, right: 0, bottom: 0 } };
  });

  const { moves, box } = pack(placed.map((group) => group.box), screen);
  const positions = new Map<number, Point>();
  placed.forEach(({ points }, i) => {
    const move = moves[i] ?? { x: 0, y: 0 };
    points.forEach((point, id) => positions.set(id, { x: point.x + move.x, y: point.y + move.y }));
  });
  return { positions, box };
}

function boxAround(points: ReadonlyMap<number, Point>, sizeOf: (id: number) => Size): Box {
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
  points.forEach(({ x, y }, id) => {
    const { radius, halfWidth, below } = sizeOf(id);
    left = Math.min(left, x - halfWidth);
    right = Math.max(right, x + halfWidth);
    top = Math.min(top, y - radius);
    bottom = Math.max(bottom, y + below);
  });
  return { left, top, right, bottom };
}
