import type { GraphNode } from '../types';
import type { Point } from './space';

export const MOVE_MS = 500;

/**
 * Moves every node to its new position and pins it there, so the simulation
 * leaves it alone. Returns a function that stops the movement.
 */
export function moveNodes(nodes: readonly GraphNode[], positions: ReadonlyMap<number, Point>, onFrame: () => void): () => void {
  const moves = nodes.flatMap((node) => {
    const to = positions.get(node.id);
    // A number that was just added has no position yet and starts at its destination.
    return to ? [{ node, to, from: { x: node.x ?? to.x, y: node.y ?? to.y } }] : [];
  });
  const show = (progress: number) => {
    for (const { node, from, to } of moves) {
      node.x = node.fx = from.x + (to.x - from.x) * progress;
      node.y = node.fy = from.y + (to.y - from.y) * progress;
    }
    onFrame();
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    show(1);
    return () => undefined;
  }
  let frame = 0;
  const start = performance.now();
  const step = () => {
    const elapsed = Math.min(1, (performance.now() - start) / MOVE_MS);
    show(1 - (1 - elapsed) ** 3);
    if (elapsed < 1) frame = requestAnimationFrame(step);
  };
  step();
  return () => cancelAnimationFrame(frame);
}
