/**
 * Parsing of untrusted node/edge arrays (persisted blobs, imported files)
 */

import type { Classification } from '@sequentyol/math';
import type { AEdge, ANode, AliquotGraph, NodeFlags } from './graph';
import { addEdge, createGraph } from './graph';

const CLASSIFICATIONS: readonly Classification[] = ['deficient', 'perfect', 'abundant'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseNode(raw: unknown): ANode | null {
  if (!isRecord(raw)) return null;
  const id = raw.id;
  const value = raw.value ?? id;
  if (typeof id !== 'number' || !Number.isSafeInteger(id) || id < 0) return null;
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) return null;
  const node: ANode = { id, value };
  if (typeof raw.s === 'number' && Number.isFinite(raw.s)) node.s = raw.s;
  if (typeof raw.class === 'string' && (CLASSIFICATIONS as readonly string[]).includes(raw.class)) {
    node.class = raw.class as Classification;
  }
  if (isRecord(raw.flags)) {
    const flags: NodeFlags = {};
    (Object.keys(raw.flags) as Array<keyof NodeFlags>).forEach((key) => {
      if (raw.flags && isRecord(raw.flags) && raw.flags[key] === true) flags[key] = true;
    });
    if (Object.keys(flags).length > 0) node.flags = flags;
  }
  return node;
}

function parseEdge(raw: unknown): AEdge | null {
  if (!isRecord(raw)) return null;
  const { source, target } = raw;
  if (typeof source !== 'number' || typeof target !== 'number') return null;
  if (!Number.isFinite(source) || !Number.isFinite(target)) return null;
  return { source, target };
}

/**
 * Builds a graph from already-parsed node/edge arrays, dropping malformed
 * entries and edges whose endpoints are missing.
 */
export function graphFromArrays(nodes: unknown, edges: unknown): AliquotGraph {
  const graph = createGraph();
  if (Array.isArray(nodes)) {
    nodes.forEach((raw) => {
      const node = parseNode(raw);
      if (node) graph.nodes.set(node.id, node);
    });
  }
  if (Array.isArray(edges)) {
    edges.forEach((raw) => {
      const edge = parseEdge(raw);
      if (edge && graph.nodes.has(edge.source) && graph.nodes.has(edge.target)) {
        addEdge(graph, edge.source, edge.target);
      }
    });
  }
  return graph;
}
