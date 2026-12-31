/**
 * Where everything in the climb chart goes, for a given size and data range.
 */

import { niceAxis, type Axis } from './scale';

const MARGIN = { top: 10, right: 16, bottom: 8, left: 56 };
const AXIS_HEIGHT = 16;
const LANE_HEIGHT = 18;
const LANE_GAP = 4;

export interface ChartLayout {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly plotBottom: number;
  readonly laneTop: Readonly<Record<'rise' | 'fall', number>>;
  readonly laneHeight: number;
  readonly axisBottom: number;
  readonly xAxis: Axis;
  readonly yAxis: Axis;
  readonly x: (step: number) => number;
  readonly y: (height: number) => number;
  /** Nearest step to a horizontal position */
  readonly stepAt: (px: number) => number;
}

export function chartLayout(width: number, height: number, lastStep: number, peak: number): ChartLayout {
  const left = MARGIN.left;
  const right = width - MARGIN.right;
  const axisBottom = height - MARGIN.bottom;
  const fall = axisBottom - AXIS_HEIGHT - LANE_HEIGHT;
  const rise = fall - LANE_GAP - LANE_HEIGHT;
  const plotBottom = rise - LANE_GAP * 2;
  const plotWidth = Math.max(1, right - left);
  const plotHeight = Math.max(1, plotBottom - MARGIN.top);
  const xAxis = niceAxis(lastStep, 10, Math.max(3, Math.floor(plotWidth / 80)));
  const yAxis = niceAxis(peak, 4, Math.max(3, Math.floor(plotHeight / 45)));

  return {
    left,
    right,
    top: MARGIN.top,
    plotBottom,
    laneTop: { rise, fall },
    laneHeight: LANE_HEIGHT,
    axisBottom,
    xAxis,
    yAxis,
    x: (step) => left + (step / xAxis.max) * plotWidth,
    y: (value) => plotBottom - (value / yAxis.max) * plotHeight,
    stepAt: (px) => Math.max(0, Math.min(lastStep, Math.round(((px - left) / plotWidth) * xAxis.max))),
  };
}

/** Right edge for a label of this width just above `level`, where the line leaves room for it. */
export function labelEdge(layout: ChartLayout, heights: readonly number[], level: number, width: number): number {
  const { left, right, stepAt, y } = layout;
  const bottom = y(level) + 2;
  for (let edge = right - 4; edge - width > left; edge -= width / 2) {
    const nearby = heights.slice(stepAt(edge - width), stepAt(edge) + 2);
    if (nearby.every((h) => y(h) > bottom || y(h) < bottom - LANE_HEIGHT)) return edge;
  }
  return right - 4;
}
