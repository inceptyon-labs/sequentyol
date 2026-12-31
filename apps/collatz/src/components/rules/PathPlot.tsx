/**
 * One number's path under the current rule, with the loop marked where it begins
 */

import { useMemo, useState, type PointerEvent } from 'react';
import { useContainerSize } from '@sequentyol/ui';
import type { RulePath } from '../../core';
import { linearTicks } from '../hailstone/scales';
import { formatNumber } from './format';
import { plotPath, signedLog, signedTickLabel, signedTicks } from './pathScale';

const PAD = { top: 28, right: 16, bottom: 40, left: 52 };

interface PathPlotProps {
  readonly path: RulePath;
  readonly description: string;
}

export function PathPlot({ path, description }: PathPlotProps) {
  const { ref, size } = useContainerSize<HTMLDivElement>();
  const [hovered, setHovered] = useState<number | null>(null);

  const { values, loopStart, loopLength } = useMemo(() => plotPath(path), [path]);
  const last = values.length - 1;
  const [min, max] = useMemo(
    () => values.reduce(([lo, hi], v) => [Math.min(lo, v), Math.max(hi, v)], [Infinity, -Infinity]),
    [values]
  );

  const width = Math.max(1, size.width - PAD.left - PAD.right);
  const height = Math.max(1, size.height - PAD.top - PAD.bottom);
  const low = signedLog(Math.min(min, 1));
  const high = signedLog(Math.max(max, 1));
  const x = (i: number) => PAD.left + (last === 0 ? 0.5 : i / last) * width;
  const y = (v: number) => PAD.top + height - ((signedLog(v) - low) / (high - low || 1)) * height;
  const line = (from: number, to: number) =>
    values.slice(from, to + 1).map((v, i) => `${x(from + i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');

  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    const ratio = (e.clientX - e.currentTarget.getBoundingClientRect().left - PAD.left) / width;
    setHovered(Math.min(last, Math.max(0, Math.round(ratio * last))));
  };
  const hoveredValue = hovered === null ? undefined : values[hovered];
  const loopX = loopStart === null ? 0 : x(loopStart);
  const labelOnLeft = loopX > PAD.left + width * 0.6;

  return (
    <div ref={ref} className="relative h-72 lg:h-96">
      {size.width > 0 && (
        <svg
          width={size.width}
          height={size.height}
          role="img"
          aria-label={description}
          className="touch-pan-y text-[11px]"
          onPointerMove={onPointerMove}
          onPointerDown={onPointerMove}
          onPointerLeave={() => setHovered(null)}
        >
          {loopStart !== null && (
            <rect x={loopX} y={PAD.top} width={PAD.left + width - loopX} height={height} className="fill-theme-cycle" opacity="0.1" />
          )}
          {signedTicks(min, max).map((tick) => (
            <g key={tick}>
              <line x1={PAD.left} x2={PAD.left + width} y1={y(tick)} y2={y(tick)} className="stroke-theme-border" />
              <text x={PAD.left - 8} y={y(tick)} dy="0.35em" textAnchor="end" className="fill-theme-muted">
                {signedTickLabel(tick)}
              </text>
            </g>
          ))}
          {linearTicks(last, 6).filter((t) => t <= last).map((tick) => (
            <text key={tick} x={x(tick)} y={PAD.top + height + 16} textAnchor="middle" className="fill-theme-muted">
              {tick.toLocaleString()}
            </text>
          ))}
          <text x={PAD.left + width / 2} y={size.height - 6} textAnchor="middle" className="fill-theme-muted">
            Step (values on a log scale)
          </text>

          <polyline points={line(0, loopStart ?? last)} fill="none" strokeWidth="2" strokeLinejoin="round" className="stroke-theme-primary" />
          {loopStart !== null && (
            <>
              <polyline points={line(loopStart, last)} fill="none" strokeWidth="2" strokeLinejoin="round" className="stroke-theme-cycle" />
              <line x1={loopX} x2={loopX} y1={PAD.top} y2={PAD.top + height} strokeWidth="1.5" strokeDasharray="6 4" className="stroke-theme-muted" />
              <circle cx={loopX} cy={y(values[loopStart] as number)} r="5" strokeWidth="2" className="fill-theme-cycle stroke-theme-panel" />
              <text x={loopX + (labelOnLeft ? -6 : 6)} y={PAD.top - 10} textAnchor={labelOnLeft ? 'end' : 'start'} className="fill-theme-text text-xs font-medium">
                Loop begins at {formatNumber(values[loopStart] as number)} (step {loopStart.toLocaleString()})
              </text>
            </>
          )}
          {path.outcome === 'escaped' && (
            <text x={PAD.left + width} y={PAD.top - 10} textAnchor="end" className="fill-theme-text text-xs font-medium">
              Last exact value, step {last.toLocaleString()}
            </text>
          )}
          {hovered !== null && hoveredValue !== undefined && (
            <>
              <line x1={x(hovered)} x2={x(hovered)} y1={PAD.top} y2={PAD.top + height} className="stroke-theme-muted" />
              <circle cx={x(hovered)} cy={y(hoveredValue)} r="5" strokeWidth="2" className="fill-theme-primary stroke-theme-panel" />
            </>
          )}
        </svg>
      )}
      {hovered !== null && hoveredValue !== undefined && (
        <div
          className="absolute top-8 pointer-events-none rounded-md px-2 py-1 text-xs shadow theme-panel"
          style={{ left: Math.max(0, Math.min(x(hovered) + 10, size.width - 170)) }}
        >
          <div className="text-theme-muted">
            Step {hovered.toLocaleString()}
            {loopStart !== null && hovered >= loopStart && loopLength > 0 && ', in the loop'}
          </div>
          <div className="font-medium tabular-nums text-theme-text">{formatNumber(hoveredValue)}</div>
        </div>
      )}
    </div>
  );
}
