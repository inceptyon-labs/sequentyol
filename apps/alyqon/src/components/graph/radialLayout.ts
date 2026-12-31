/**
 * Direct layout for graphs too large to simulate. Every number has one
 * successor, so the graph is a set of trees that end in 0, a cycle, or a
 * truncated value. Those ends sit in the middle and predecessors fan outwards.
 */

import { endpointId, type GraphData, type GraphNode } from './types';

/** Above this many nodes the simulation blocks the page and never untangles. */
export const RADIAL_LAYOUT_ABOVE = 8000;

const RING_GAP = 90;
const NODE_SPACING = 54;

export function applyRadialLayout({ nodes, links }: GraphData): void {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const successor = new Map<number, number>();
  for (const link of links) {
    const source = endpointId(link.source);
    const target = endpointId(link.target);
    if (source !== target && !successor.has(source)) successor.set(source, target);
  }

  // Break each cycle at the first member reached so the rest becomes a tree.
  const state = new Map<number, 'open' | 'done'>();
  for (const { id } of nodes) {
    const path: number[] = [];
    let current: number | undefined = id;
    while (current !== undefined && !state.has(current)) {
      state.set(current, 'open');
      path.push(current);
      current = successor.get(current);
    }
    if (current !== undefined && state.get(current) === 'open') successor.delete(current);
    for (const visited of path) state.set(visited, 'done');
  }

  const children = new Map<number, number[]>();
  const roots: number[] = [];
  for (const { id } of nodes) {
    const parent = successor.get(id);
    if (parent === undefined || !byId.has(parent)) roots.push(id);
    else if (children.has(parent)) children.get(parent)?.push(id);
    else children.set(parent, [id]);
  }

  // Breadth-first order lists parents before children; walk it backwards to count leaves.
  const order: { id: number; depth: number }[] = roots.map((id) => ({ id, depth: 1 }));
  for (let i = 0; i < order.length; i++) {
    const entry = order[i];
    if (!entry) continue;
    for (const child of children.get(entry.id) ?? []) order.push({ id: child, depth: entry.depth + 1 });
  }
  const leaves = new Map<number, number>();
  const ringSize: number[] = [];
  for (let i = order.length - 1; i >= 0; i--) {
    const entry = order[i];
    if (!entry) continue;
    const kids = children.get(entry.id);
    leaves.set(entry.id, kids ? kids.reduce((sum, kid) => sum + (leaves.get(kid) ?? 1), 0) : 1);
    ringSize[entry.depth] = (ringSize[entry.depth] ?? 0) + 1;
  }

  const radius: number[] = [0];
  for (let depth = 1; depth < ringSize.length; depth++) {
    const needed = ((ringSize[depth] ?? 0) * NODE_SPACING) / (2 * Math.PI);
    radius[depth] = Math.max((radius[depth - 1] ?? 0) + RING_GAP, needed);
  }

  const total = roots.reduce((sum, id) => sum + (leaves.get(id) ?? 1), 0);
  const start = new Map<number, number>();
  let offset = 0;
  for (const id of roots) {
    start.set(id, offset);
    offset += leaves.get(id) ?? 1;
  }
  for (const { id, depth } of order) {
    const from = start.get(id) ?? 0;
    place(byId.get(id), ((from + (leaves.get(id) ?? 1) / 2) / total) * 2 * Math.PI, radius[depth] ?? 0);
    let childStart = from;
    for (const child of children.get(id) ?? []) {
      start.set(child, childStart);
      childStart += leaves.get(child) ?? 1;
    }
  }
}

function place(node: GraphNode | undefined, angle: number, radius: number): void {
  if (!node) return;
  node.x = Math.cos(angle) * radius;
  node.y = Math.sin(angle) * radius;
  node.vx = 0;
  node.vy = 0;
  // A node still held by a drag would snap back to the pointer.
  node.fx = undefined;
  node.fy = undefined;
}
