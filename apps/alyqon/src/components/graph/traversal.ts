/**
 * Pure graph walks used for highlighting.
 */

import { edgeKey } from '../../core/graph';
import type { Adjacency } from '../../state/reachability';
import type { BranchHighlight } from './types';

/** Every node reachable from `start` ignoring edge direction. */
export function connectedComponent(start: number, outgoing: Adjacency, incoming: Adjacency): Set<number> {
  const connected = new Set<number>([start]);
  const stack = [start];
  while (stack.length > 0) {
    const current = stack.pop();
    if (current === undefined) break;
    const neighbors = [...(outgoing.get(current) ?? []), ...(incoming.get(current) ?? [])];
    neighbors.forEach((next) => {
      if (!connected.has(next)) {
        connected.add(next);
        stack.push(next);
      }
    });
  }
  return connected;
}

/** Upstream to every head plus downstream to every terminal through the clicked edge. */
export function computeBranchFromEdge(
  sourceId: number,
  targetId: number,
  outgoing: Adjacency,
  incoming: Adjacency
): BranchHighlight {
  const nodes = new Set<number>([sourceId, targetId]);
  const links = new Set<string>([edgeKey(sourceId, targetId)]);

  const upQueue = [sourceId];
  while (upQueue.length > 0) {
    const current = upQueue.pop();
    if (current === undefined) break;
    (incoming.get(current) ?? []).forEach((source) => {
      const key = edgeKey(source, current);
      if (links.has(key)) return;
      links.add(key);
      if (!nodes.has(source)) {
        nodes.add(source);
        upQueue.push(source);
      }
    });
  }

  const downQueue = [targetId];
  while (downQueue.length > 0) {
    const current = downQueue.pop();
    if (current === undefined) break;
    (outgoing.get(current) ?? []).forEach((target) => {
      const key = edgeKey(current, target);
      if (links.has(key)) return;
      links.add(key);
      if (!nodes.has(target)) {
        nodes.add(target);
        downQueue.push(target);
      }
    });
  }

  return { nodes, links };
}

/** The single linear chain through the clicked edge: first parent up to a head, first child down to the end. */
export function extractLinearChain(
  sourceId: number,
  targetId: number,
  outgoing: Adjacency,
  incoming: Adjacency
): number[] {
  const visited = new Set<number>();
  let head = sourceId;
  let current = sourceId;
  while (true) {
    const parent = incoming.get(current)?.[0];
    if (parent === undefined || visited.has(parent)) {
      head = current;
      break;
    }
    visited.add(current);
    current = parent;
  }

  const chain: number[] = [];
  visited.clear();
  let cursor: number | undefined = head;
  while (cursor !== undefined && !visited.has(cursor)) {
    chain.push(cursor);
    visited.add(cursor);
    const successors: number[] = outgoing.get(cursor) ?? [];
    cursor = cursor !== targetId && successors.includes(targetId) ? targetId : successors[0];
  }
  return chain;
}
