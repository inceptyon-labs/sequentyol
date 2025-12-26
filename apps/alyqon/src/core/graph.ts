/**
 * Graph data structure and merge operations
 */

import type { Classification } from './aliquot';
import { isColossallyAbundant } from './aliquot';
import type { SequenceResult } from './sequence';
import type { AliquotCache } from './cache';

export interface ANode {
  readonly id: number;
  readonly value: number;
  s?: number;
  class?: Classification;
  flags?: {
    terminal?: boolean;
    inCycle?: boolean;
    perfect?: boolean;
    aspiring?: boolean;
    amicable?: boolean;
    sociable?: boolean;
    colossallyAbundant?: boolean;
  };
}

export interface AEdge {
  readonly source: number;
  readonly target: number;
}

export interface AliquotGraph {
  nodes: Map<number, ANode>;
  edges: AEdge[];
  __edgeLookups?: Set<string>;
}

/**
 * Creates an empty graph
 */
export function createGraph(): AliquotGraph {
  return {
    nodes: new Map(),
    edges: [],
    __edgeLookups: new Set(),
  };
}

/**
 * Merges a sequence result into the graph
 * @param graph - existing graph
 * @param result - sequence result to merge
 * @param cache - aliquot sum cache for node metadata
 * @returns updated graph
 */
interface MergeOptions {
  mutable?: boolean;
  edgeLookup?: Set<string>;
}

export function mergeSequence(
  graph: AliquotGraph,
  result: SequenceResult,
  cache: AliquotCache,
  options?: MergeOptions
): AliquotGraph {
  const { chain, cycle, terminated, perfect } = result;

  const targetGraph: AliquotGraph = options?.mutable
    ? graph
    : {
        nodes: new Map(graph.nodes),
        edges: [...graph.edges],
        __edgeLookups: new Set(graph.__edgeLookups),
      };

  // Detect amicable pairs (2-cycles) and sociable numbers (cycles > 2)
  const isAmicablePair = cycle && cycle.length === 2 && !perfect;
  const isSociable = cycle && cycle.length > 2 && !perfect;

  // Create nodes for all values in chain
  chain.forEach((value) => {
    if (!targetGraph.nodes.has(value)) {
      const s = value > 0 ? cache.get(value) : 0;
      const nodeClass = value > 0 ? classifyNode(value, s) : undefined;

      // Determine flags
      const flags: ANode['flags'] = {};
      if (value === 0 || (value === 1 && terminated)) {
        flags.terminal = true;
      }

      // Check if this value is actually a perfect number (s(n) = n)
      const isPerfectNumber = s === value;

      if (perfect) {
        // For perfect sequences, check if this specific value is the perfect number
        if (isPerfectNumber) {
          flags.perfect = true;
          flags.inCycle = true;
        } else {
          // This is an aspiring number - it leads to a perfect number but isn't one itself
          flags.aspiring = true;
        }
      } else if (cycle && cycle.includes(value)) {
        // For non-perfect cycles (amicable, sociable)
        flags.inCycle = true;
        if (isAmicablePair) {
          flags.amicable = true;
        } else if (isSociable) {
          flags.sociable = true;
        }
      }
      if (isColossallyAbundant(value)) {
        flags.colossallyAbundant = true;
      }

      const node: ANode = {
        id: value,
        value,
        s,
        class: nodeClass,
        flags: Object.keys(flags).length > 0 ? flags : undefined,
      };

      targetGraph.nodes.set(value, node);
    } else {
      // Update existing node flags if needed
      const existingNode = targetGraph.nodes.get(value);
      if (existingNode) {
        const updatedFlags = { ...existingNode.flags };
        const s = value > 0 ? cache.get(value) : 0;
        const isPerfectNumber = s === value;

        if (perfect) {
          // For perfect sequences, check if this specific value is the perfect number
          if (isPerfectNumber) {
            updatedFlags.perfect = true;
            updatedFlags.inCycle = true;
          } else {
            // This is an aspiring number - it leads to a perfect number but isn't one itself
            updatedFlags.aspiring = true;
          }
        } else if (cycle && cycle.includes(value)) {
          // For non-perfect cycles (amicable, sociable)
          updatedFlags.inCycle = true;
          if (isAmicablePair) {
            updatedFlags.amicable = true;
          } else if (isSociable) {
            updatedFlags.sociable = true;
          }
        }

        if (isColossallyAbundant(value)) {
          updatedFlags.colossallyAbundant = true;
        }
        if (Object.keys(updatedFlags).length > 0) {
          const updatedNode = { ...existingNode, flags: updatedFlags };
          targetGraph.nodes.set(value, updatedNode);
        }
      }
    }
  });

  // Create edges between consecutive values
  for (let i = 0; i < chain.length - 1; i++) {
    const source = chain[i];
    const target = chain[i + 1];

    if (source !== undefined && target !== undefined) {
      const edgeSet = options?.edgeLookup ?? targetGraph.__edgeLookups;
      const edgeKey = `${source}->${target}`;
      if (!edgeSet?.has(edgeKey)) {
        targetGraph.edges.push({ source, target });
        edgeSet?.add(edgeKey);
      }

      // For amicable pairs, also add the reverse edge to show bidirectional relationship
      if (isAmicablePair && cycle && cycle.includes(source) && cycle.includes(target)) {
        const reverseKey = `${target}->${source}`;
        if (!edgeSet?.has(reverseKey)) {
          targetGraph.edges.push({ source: target, target: source });
          edgeSet?.add(reverseKey);
        }
      }
    }
  }

  // For perfect numbers, create a self-loop edge
  if (perfect && cycle && cycle.length > 0) {
    const perfectValue = cycle[0]; // The actual perfect number is in the cycle array
    if (perfectValue !== undefined) {
      const edgeSet = options?.edgeLookup ?? targetGraph.__edgeLookups;
      const edgeKey = `${perfectValue}->${perfectValue}`;
      if (!edgeSet?.has(edgeKey)) {
        targetGraph.edges.push({ source: perfectValue, target: perfectValue });
        edgeSet?.add(edgeKey);
      }
    }
  }

  // For sociable numbers (cycles > 2), close the loop by connecting last to first
  if (isSociable && cycle && cycle.length > 2) {
    const lastValue = cycle[cycle.length - 1];
    const firstValue = cycle[0];
    if (lastValue !== undefined && firstValue !== undefined) {
      const edgeSet = options?.edgeLookup ?? targetGraph.__edgeLookups;
      const edgeKey = `${lastValue}->${firstValue}`;
      if (!edgeSet?.has(edgeKey)) {
        targetGraph.edges.push({ source: lastValue, target: firstValue });
        edgeSet?.add(edgeKey);
      }
    }
  }

  return targetGraph;
}

/**
 * Helper to classify a node
 */
function classifyNode(n: number, s: number): Classification {
  if (s < n) return 'deficient';
  if (s === n) return 'perfect';
  return 'abundant';
}

/**
 * Exports graph to JSON-serializable format
 */
export function exportGraph(graph: AliquotGraph): string {
  const data = {
    version: 1,
    nodes: Array.from(graph.nodes.values()),
    edges: graph.edges,
    timestamp: Date.now(),
  };
  return JSON.stringify(data, null, 2);
}

/**
 * Imports graph from JSON string
 */
export function importGraph(json: string): AliquotGraph | null {
  try {
    const data = JSON.parse(json) as {
      version: number;
      nodes: ANode[];
      edges: AEdge[];
    };

    if (data.version !== 1) {
      console.error('Unsupported graph version');
      return null;
    }

    const graph = createGraph();
    data.nodes.forEach((node) => {
      graph.nodes.set(node.id, node);
    });
    graph.edges = data.edges;
    graph.__edgeLookups = new Set(
      data.edges.map((edge) => `${edge.source}->${edge.target}`)
    );

    return graph;
  } catch (error) {
    console.error('Failed to import graph:', error);
    return null;
  }
}

/**
 * Clears the graph
 */
export function clearGraph(): AliquotGraph {
  return createGraph();
}

/**
 * Gets graph statistics
 */
export function getGraphStats(graph: AliquotGraph): {
  nodeCount: number;
  edgeCount: number;
  perfectCount: number;
  cycleCount: number;
  deficientCount: number;
  abundantCount: number;
  colossallyAbundantCount: number;
} {
  let perfectCount = 0;
  let cycleCount = 0;
  let deficientCount = 0;
  let abundantCount = 0;
  let colossallyAbundantCount = 0;

  graph.nodes.forEach((node) => {
    if (node.flags?.perfect) perfectCount++;
    if (node.flags?.inCycle) cycleCount++;
    if (node.flags?.colossallyAbundant) colossallyAbundantCount++;

    // Count by classification
    if (node.class === 'deficient') deficientCount++;
    if (node.class === 'abundant') abundantCount++;
  });

  return {
    nodeCount: graph.nodes.size,
    edgeCount: graph.edges.length,
    perfectCount,
    cycleCount,
    deficientCount,
    abundantCount,
    colossallyAbundantCount,
  };
}
