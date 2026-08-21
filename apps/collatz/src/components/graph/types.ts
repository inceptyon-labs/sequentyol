/**
 * Shared node/link shapes for the force-graph canvases
 */

export interface GraphNodeBase {
  readonly id: number;
  readonly value: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number;
  fy?: number;
}

export interface GraphLink<N extends GraphNodeBase> {
  source: number | N;
  target: number | N;
}

export interface GraphNeighbors {
  readonly next?: number;
  readonly prev?: number;
}

/** Secondary emphasis drawn around a node in addition to its fill colour. */
export type NodeEmphasis = 'ring' | 'dashed' | null;
