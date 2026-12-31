/**
 * Places one group around its middle, one step further out per ring. Where a
 * ring is crowded the branches run straight outwards. Where only a few are
 * left they turn together into a spiral, so a long sequence stays compact.
 */

import type { Branch, Group } from './forest';
import { Space, type PlacedNode, type Point, type Size } from './space';

export interface SpiralShape {
  /** Length of a line between two numbers */
  readonly step: number;
  /** Room for each branch end, in steps; branches never spread wider than their share of the circle */
  readonly spread: number;
  /** Width against height, so the drawing suits the screen */
  readonly aspect: number;
}

interface Slot {
  readonly branch: Branch;
  readonly parent: PlacedNode;
  /** Direction from the middle, before the turn of the ring is added */
  readonly angle: number;
  readonly width: number;
}

interface Ring {
  readonly radius: number;
  readonly turn: number;
}

/** Share of a step that goes outwards, from a tight spiral to straight out */
const SLOPES = [0.01, 0.02, 0.035, 0.055, 0.08, 0.12, 0.17, 0.23, 0.3, 0.38, 0.47, 0.57, 0.68, 0.8, 0.9, 1];
/** Wide labels side by side need a longer line than the same labels one above the other */
const STRETCHES = [1, 1.25, 1.55, 1.9, 2.4];
const MAX_GROWTH = 40;

export function placeGroup(group: Group, sizeOf: (id: number) => Size, shape: SpiralShape): Map<number, Point> | null {
  const space = new Space();
  const placed = new Map<number, Point>();
  const middle = placeMiddle(group, sizeOf, shape, space);
  if (!middle) return null;
  for (const { node } of middle.slots) placed.set(node.id, node);

  let ring: Ring = { radius: middle.radius, turn: 0 };
  let level = middle.slots;
  while (level.some(({ branch }) => branch.children.length > 0)) {
    const next = placeRing(level, ring, sizeOf, shape, space);
    if (!next) return null;
    for (const { node } of next.slots) placed.set(node.id, node);
    ring = next.ring;
    level = next.slots;
  }
  return placed;
}

interface Placed {
  readonly branch: Branch;
  readonly node: PlacedNode;
  readonly angle: number;
  readonly width: number;
}

function placeMiddle(group: Group, sizeOf: (id: number) => Size, shape: SpiralShape, space: Space) {
  const width = (2 * Math.PI) / group.length;
  let radius = group.length === 1 ? 0 : shape.step / 2 / Math.sin(Math.PI / group.length);
  for (let i = 0; i < MAX_GROWTH; i++, radius *= 1.1) {
    const mark = space.mark();
    const slots: Placed[] = [];
    for (const [index, branch] of group.entries()) {
      const angle = index * width - Math.PI / 2;
      const node = space.add(branch.id, polar(radius, angle, shape.aspect), sizeOf(branch.id), slots[index - 1]?.node ?? null);
      if (!node) break;
      slots.push({ branch, node, angle, width });
    }
    if (slots.length === group.length) return { slots, radius };
    space.rollback(mark);
  }
  return null;
}

function placeRing(level: readonly Placed[], from: Ring, sizeOf: (id: number) => Size, shape: SpiralShape, space: Space) {
  const attempt = (ring: Ring) => {
    const mark = space.mark();
    const slots: Placed[] = [];
    for (const { branch, parent, angle, width } of spreadChildren(level, ring.radius, shape)) {
      const node = space.add(branch.id, polar(ring.radius, angle + ring.turn, shape.aspect), sizeOf(branch.id), parent);
      if (!node) {
        space.rollback(mark);
        return null;
      }
      slots.push({ branch, node, angle, width });
    }
    return { slots, ring };
  };

  if (from.radius > 0) {
    for (const slope of SLOPES) {
      for (const stretch of STRETCHES) {
        const step = shape.step * stretch;
        const radius = from.radius + step * slope;
        const across = step * Math.sqrt(1 - slope * slope);
        const turn = 2 * Math.asin(Math.min(1, across / (2 * Math.sqrt(radius * from.radius))));
        const result = attempt({ radius, turn: from.turn + turn });
        if (result) return result;
      }
    }
  }
  let growth = shape.step;
  for (let i = 0; i < MAX_GROWTH; i++, growth *= 1.2) {
    const result = attempt({ radius: from.radius + growth, turn: from.turn });
    if (result) return result;
  }
  return null;
}

function spreadChildren(level: readonly Placed[], radius: number, { step, spread }: SpiralShape): Slot[] {
  const slots: Slot[] = [];
  for (const { branch, node, angle, width } of level) {
    const used = Math.min(width, (branch.leaves * step * spread) / radius);
    let start = angle - used / 2;
    for (const child of branch.children) {
      const share = (used * child.leaves) / branch.leaves;
      // An only child keeps the whole share, so its own branches can still spread.
      slots.push({ branch: child, parent: node, angle: start + share / 2, width: branch.children.length === 1 ? width : share });
      start += share;
    }
  }
  return slots;
}

function polar(radius: number, angle: number, aspect: number): Point {
  const wide = Math.sqrt(aspect);
  return { x: Math.cos(angle) * radius * wide, y: (Math.sin(angle) * radius) / wide };
}
