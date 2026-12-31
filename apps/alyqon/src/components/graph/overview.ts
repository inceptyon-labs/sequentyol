/**
 * Batched drawing for large, static graphs while zoomed out: one path for all
 * links and one per node colour, instead of a canvas call per item.
 */

import type { ThemeColors } from '@sequentyol/ui';
import { endpointId, getNodeRadius, type GraphData, type GraphNode } from './types';

/** Below this scale individual nodes are too small to read or click. */
export const OVERVIEW_BELOW_SCALE = 0.35;

export interface Overview {
  readonly links: Path2D;
  readonly nodes: ReadonlyMap<string, Path2D>;
  /** Palette the node colours came from */
  readonly colors: ThemeColors;
}

export function buildOverview(
  data: GraphData,
  nodeMap: ReadonlyMap<number, GraphNode>,
  colors: ThemeColors
): Overview {
  const links = new Path2D();
  for (const link of data.links) {
    const source = nodeMap.get(endpointId(link.source));
    const target = nodeMap.get(endpointId(link.target));
    if (!source || !target) continue;
    links.moveTo(source.x ?? 0, source.y ?? 0);
    links.lineTo(target.x ?? 0, target.y ?? 0);
  }

  const nodes = new Map<string, Path2D>();
  for (const node of data.nodes) {
    let path = nodes.get(node.color);
    if (!path) {
      path = new Path2D();
      nodes.set(node.color, path);
    }
    const radius = getNodeRadius(node.data.value);
    path.rect((node.x ?? 0) - radius, (node.y ?? 0) - radius, radius * 2, radius * 2);
  }
  return { links, nodes, colors };
}

export function drawOverview(ctx: CanvasRenderingContext2D, scale: number, overview: Overview): void {
  ctx.strokeStyle = overview.colors.edge;
  ctx.lineWidth = 0.6 / scale;
  ctx.stroke(overview.links);
  overview.nodes.forEach((path, color) => {
    ctx.fillStyle = color;
    ctx.fill(path);
  });
}
