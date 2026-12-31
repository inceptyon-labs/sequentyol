/**
 * Collatz forward-sequence graph (n -> collatz(n) -> ... -> 1)
 */

import { useCallback, useMemo } from 'react';
import type { ThemeColors } from '@sequentyol/ui';
import { useCollatzStore } from '../state/store';
import {
  forwardNodeBucket,
  indexNeighbors,
  type CollatzNode,
  type CollatzNodeFlags,
} from '../core';
import { GraphCanvas } from './graph/GraphCanvas';
import { useStableGraphData } from './graph/useStableGraphData';
import type { GraphNodeBase, NodeEmphasis } from './graph/types';

interface ForwardNode extends GraphNodeBase {
  stoppingTime?: number;
  totalStoppingTime?: number;
  peak?: number;
  flags: CollatzNodeFlags;
}

const toForwardNode = (n: CollatzNode): ForwardNode => ({
  id: n.id,
  value: n.value,
  stoppingTime: n.stoppingTime,
  totalStoppingTime: n.totalStoppingTime,
  peak: n.peak,
  flags: n.flags,
});

const sizeFor = (node: ForwardNode): number =>
  node.flags.isOne ? 8 : 4 + Math.log10(node.value + 1) * 1.5;

const showLabel = (node: ForwardNode, globalScale: number, nodeCount: number): boolean =>
  nodeCount < 50 || globalScale > 1.5 || node.flags.isOne;

export function CollatzGraphView() {
  const graph = useCollatzStore((s) => s.graph);
  const selectedNode = useCollatzStore((s) => s.selectedNode);
  const highlightMode = useCollatzStore((s) => s.highlightMode);
  const showRecordHolders = useCollatzStore((s) => s.showRecordHolders);
  const focusRequest = useCollatzStore((s) => s.focusRequest);
  const selectNode = useCollatzStore((s) => s.selectNode);

  const sources = useMemo(() => Array.from(graph.nodes.values()), [graph]);
  const { nodes, links } = useStableGraphData(sources, graph.edges, toForwardNode);

  const colorFor = useCallback(
    (node: ForwardNode, colors: ThemeColors): string =>
      colors[forwardNodeBucket(node, highlightMode, showRecordHolders).colorKey],
    [highlightMode, showRecordHolders]
  );

  const emphasisFor = useCallback(
    (node: ForwardNode): NodeEmphasis =>
      showRecordHolders && (node.flags.isStoppingTimeRecord || node.flags.isPeakRecord)
        ? 'dashed'
        : null,
    [showRecordHolders]
  );

  const neighbors = useMemo(() => indexNeighbors(graph.edges), [graph]);
  const neighborsOf = useCallback(
    (id: number) => ({ next: neighbors.next.get(id), prev: neighbors.prev.get(id) }),
    [neighbors]
  );

  if (nodes.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-theme-bg">
        <p className="text-theme-muted">Compute a number to see its sequence</p>
      </div>
    );
  }

  return (
    <GraphCanvas<ForwardNode>
      nodes={nodes}
      links={links}
      selectedId={selectedNode}
      focusRequest={focusRequest}
      colorFor={colorFor}
      sizeFor={sizeFor}
      emphasisFor={emphasisFor}
      showLabel={showLabel}
      neighborsOf={neighborsOf}
      onSelect={selectNode}
      ariaLabel={`Collatz forward graph with ${nodes.length} numbers. Arrow right follows the sequence, arrow left goes to a predecessor.`}
    />
  );
}
