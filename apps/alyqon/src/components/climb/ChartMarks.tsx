/**
 * The still part of the climb chart: axes, driver stretches and the line.
 */

import { memo } from 'react';
import type { DriverStretch } from '../../core/climbMath';
import { superscript } from '../../utils/bigFormat';
import { EFFECT } from './driverText';
import { labelEdge, type ChartLayout } from './layout';

/** The graph view stops at 10^12. */
const GRAPH_LIMIT = 12;
const LABEL_CHAR_WIDTH = 7;

interface ChartMarksProps {
  layout: ChartLayout;
  heights: readonly number[];
  stretches: readonly DriverStretch[];
}

export const ChartMarks = memo(function ChartMarks({ layout, heights, stretches }: ChartMarksProps) {
  const { left, right, top, plotBottom, laneTop, laneHeight, axisBottom, xAxis, yAxis, x, y } = layout;
  const path = heights.map((h, step) => `${step === 0 ? 'M' : 'L'}${x(step).toFixed(1)},${y(h).toFixed(1)}`).join('');
  const lastStep = heights.length - 1;

  return (
    <g className="text-[11px]">
      {yAxis.ticks.map((tick) => (
        <g key={tick}>
          <line x1={left} x2={right} y1={y(tick)} y2={y(tick)} className="stroke-theme-border" />
          <text x={left - 8} y={y(tick)} dy="0.35em" textAnchor="end" className="fill-theme-muted">
            10{superscript(tick)}
          </text>
        </g>
      ))}
      {xAxis.ticks.map((tick) => (
        <text key={tick} x={x(tick)} y={axisBottom} textAnchor="middle" className="fill-theme-muted tabular-nums">
          {tick.toLocaleString()}
        </text>
      ))}
      <text x={left - 14} y={axisBottom} textAnchor="end" className="fill-theme-muted">
        Step
      </text>

      {(['rise', 'fall'] as const).map((effect) => (
        <g key={effect}>
          <rect x={left} width={right - left} y={laneTop[effect]} height={laneHeight} rx={3} className="fill-theme-hover" />
          <text x={left - 8} y={laneTop[effect] + laneHeight / 2} dy="0.35em" textAnchor="end" className="fill-theme-text">
            <tspan className={EFFECT[effect].fill}>{EFFECT[effect].arrow}</tspan> {effect === 'rise' ? 'Up' : 'Down'}
          </text>
        </g>
      ))}
      {stretches.map(({ from, to, label, effect }) => {
        // A driver at step n shapes the move from n to n + 1.
        const start = x(from);
        // One pixel less, so neighbouring drivers stay apart.
        const width = Math.max(1.5, x(Math.min(to + 1, Math.max(lastStep, 1))) - start - 1);
        const { fill } = EFFECT[effect];
        return (
          <g key={from}>
            <rect x={start} width={width} y={top} height={plotBottom - top} className={fill} fillOpacity={0.09} />
            <rect x={start} width={width} y={laneTop[effect]} height={laneHeight} className={fill} fillOpacity={0.35} />
            <rect x={start} width={width} y={laneTop[effect] + laneHeight - 3} height={3} className={fill} />
            {width > label.length * LABEL_CHAR_WIDTH + 8 && (
              <text x={start + width / 2} y={laneTop[effect] + laneHeight / 2 - 1} dy="0.35em" textAnchor="middle" className="fill-theme-text">
                {label}
              </text>
            )}
          </g>
        );
      })}

      {yAxis.max > GRAPH_LIMIT && (
        <g>
          <line x1={left} x2={right} y1={y(GRAPH_LIMIT)} y2={y(GRAPH_LIMIT)} className="stroke-theme-muted" strokeWidth={1.5} strokeDasharray="6 4" />
          <text x={labelEdge(layout, heights, GRAPH_LIMIT, 100)} y={y(GRAPH_LIMIT) - 5} textAnchor="end" className="fill-theme-muted">
            Graph limit 10¹²
          </text>
        </g>
      )}

      <path d={path} fill="none" className="stroke-theme-text" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      {lastStep >= 0 && (
        <circle cx={x(lastStep)} cy={y(heights[lastStep] ?? 0)} r={4} className="fill-theme-text stroke-theme-panel" strokeWidth={2} />
      )}
    </g>
  );
});
