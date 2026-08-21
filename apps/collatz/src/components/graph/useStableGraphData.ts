/**
 * Keeps force-graph node and link objects stable across data updates so
 * simulation state (x, y, vx, vy, fx, fy) survives when the graph grows.
 */

import { useMemo, useRef } from 'react';
import type { GraphLink, GraphNodeBase } from './types';

interface SourceEdge {
  readonly source: number;
  readonly target: number;
}

export interface StableGraphData<N extends GraphNodeBase> {
  readonly nodes: N[];
  readonly links: GraphLink<N>[];
}

export function useStableGraphData<S, N extends GraphNodeBase>(
  sources: readonly S[],
  edges: readonly SourceEdge[],
  toNode: (source: S) => N
): StableGraphData<N> {
  const nodeMap = useRef(new Map<number, N>());
  const linkMap = useRef(new Map<string, GraphLink<N>>());

  return useMemo(() => {
    const nextNodes = new Map<number, N>();
    const nodes: N[] = [];
    for (const source of sources) {
      const fresh = toNode(source);
      const existing = nodeMap.current.get(fresh.id);
      // Reuse the existing object (keeps layout state), refresh its data fields.
      const node = existing ? Object.assign(existing, fresh) : fresh;
      nextNodes.set(node.id, node);
      nodes.push(node);
    }
    nodeMap.current = nextNodes;

    const nextLinks = new Map<string, GraphLink<N>>();
    const links: GraphLink<N>[] = [];
    for (const edge of edges) {
      const key = `${edge.source}->${edge.target}`;
      const link = linkMap.current.get(key) ?? { source: edge.source, target: edge.target };
      nextLinks.set(key, link);
      links.push(link);
    }
    linkMap.current = nextLinks;

    return { nodes, links };
  }, [sources, edges, toNode]);
}
