/**
 * Converts the store graph into force-graph data with stable node identity:
 * existing node objects are reused so the simulation keeps their positions.
 */

import { useMemo, useRef } from 'react';
import type { ThemeColors } from '@sequentyol/ui';
import type { AliquotGraph } from '../../core/graph';
import { edgeKey } from '../../core/graph';
import { nodeColorFor } from './colors';
import type { GraphData, GraphLink, GraphNode } from './types';

export interface GraphDataResult {
  data: GraphData;
  nodeMap: Map<number, GraphNode>;
  /** Nodes that did not exist in the previous data set */
  addedCount: number;
}

export function useGraphData(graph: AliquotGraph, colors: ThemeColors): GraphDataResult {
  const nodeMapRef = useRef(new Map<number, GraphNode>());
  const linkMapRef = useRef(new Map<string, GraphLink>());
  const colorsRef = useRef(colors);
  colorsRef.current = colors;

  // Structure changes only when the graph changes. Colors are applied in place
  // below so a theme switch never produces a new data set (no re-layout).
  const result = useMemo<GraphDataResult>(() => {
    const nodeMap = nodeMapRef.current;
    const linkMap = linkMapRef.current;
    const palette = colorsRef.current;
    let addedCount = 0;

    const seenNodes = new Set<number>();
    const nodes: GraphNode[] = [];
    graph.nodes.forEach((data, id) => {
      seenNodes.add(id);
      let node = nodeMap.get(id);
      if (node) {
        node.data = data;
        node.color = nodeColorFor(data, palette);
      } else {
        node = { id, data, color: nodeColorFor(data, palette), label: data.value.toLocaleString() };
        nodeMap.set(id, node);
        addedCount++;
      }
      nodes.push(node);
    });
    nodeMap.forEach((_, id) => {
      if (!seenNodes.has(id)) nodeMap.delete(id);
    });

    const seenLinks = new Set<string>();
    const links: GraphLink[] = [];
    graph.edges.forEach((edge) => {
      const key = edgeKey(edge.source, edge.target);
      seenLinks.add(key);
      let link = linkMap.get(key);
      if (!link) {
        link = { source: edge.source, target: edge.target, key };
        linkMap.set(key, link);
      }
      links.push(link);
    });
    linkMap.forEach((_, key) => {
      if (!seenLinks.has(key)) linkMap.delete(key);
    });

    return { data: { nodes, links }, nodeMap, addedCount };
  }, [graph]);

  // Theme change: recolor in place, keep the same data reference.
  useMemo(() => {
    result.nodeMap.forEach((node) => {
      node.color = nodeColorFor(node.data, colors);
    });
  }, [colors, result]);

  return result;
}
