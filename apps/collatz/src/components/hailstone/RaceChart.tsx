/**
 * The race canvas. The still parts are drawn once and copied under the runners on every frame.
 */

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent,
} from 'react';
import { useContainerSize, useTheme } from '@sequentyol/ui';
import type { HailstoneScale } from '../../state/types';
import { cssColor } from '../../core';
import { drawBackdrop, drawHover, drawRunners, scalesFor, type ChartOptions, type HailstoneSeries } from './draw';

export interface RaceChartHandle {
  readonly draw: (position: number) => void;
}

interface RaceChartProps {
  readonly series: readonly HailstoneSeries[];
  readonly scale: HailstoneScale;
  readonly title: string;
  readonly description: string;
  readonly position: MutableRefObject<number>;
}

interface Hover {
  readonly index: number;
  readonly x: number;
  readonly y: number;
}

const TOOLTIP_WIDTH = 190;

export const RaceChart = forwardRef<RaceChartHandle, RaceChartProps>(function RaceChart(
  { series, scale, title, description, position },
  handle
) {
  const { ref, size } = useContainerSize<HTMLDivElement>();
  const { themeColors } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backdrop = useRef<HTMLCanvasElement | null>(null);
  const [hover, setHover] = useState<Hover | null>(null);
  const hoverIndex = hover?.index ?? null;

  const { options, scales } = useMemo(() => {
    const chart: ChartOptions = { width: size.width, height: size.height, series, scale, colors: themeColors, title };
    return { options: chart, scales: scalesFor(chart) };
  }, [size.width, size.height, series, scale, themeColors, title]);

  const draw = useCallback(
    (at: number) => {
      const ctx = canvasRef.current?.getContext('2d');
      if (!ctx || !backdrop.current || options.width === 0) return;
      ctx.drawImage(backdrop.current, 0, 0, options.width, options.height);
      drawRunners(ctx, options, scales, at);
      if (hoverIndex !== null) drawHover(ctx, options, scales, hoverIndex);
    },
    [options, scales, hoverIndex]
  );
  useImperativeHandle(handle, () => ({ draw }), [draw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || options.width === 0 || options.height === 0) return;
    const dpr = window.devicePixelRatio || 1;
    const still = document.createElement('canvas');
    for (const target of [canvas, still]) {
      target.width = Math.round(options.width * dpr);
      target.height = Math.round(options.height * dpr);
      target.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const ctx = still.getContext('2d');
    if (ctx) drawBackdrop(ctx, options);
    backdrop.current = still;
  }, [options]);

  useEffect(() => draw(position.current), [draw, position]);

  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    setHover({ index: scales.indexAt(x), x, y: e.clientY - rect.top });
  };

  return (
    <div ref={ref} className="relative flex-1 min-h-[240px] overflow-hidden">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={description}
        className="absolute inset-0 touch-pan-y"
        style={{ width: size.width, height: size.height }}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerMove}
        onPointerLeave={() => setHover(null)}
      />
      {hover && (
        <div
          className="absolute pointer-events-none rounded-md px-2 py-1 text-xs shadow theme-panel"
          style={{
            left: Math.max(0, Math.min(hover.x + 12, size.width - TOOLTIP_WIDTH)),
            top: Math.max(0, Math.min(hover.y + 12, size.height - 30 - series.length * 16)),
          }}
        >
          <div className="font-medium text-theme-text">Step {hover.index}</div>
          {series.map(({ n, values, lane }) => (
            <div key={n} className="flex items-center gap-1 text-theme-muted">
              <span aria-hidden="true" className="w-2 h-2 rounded-full" style={{ backgroundColor: cssColor(lane.colorKey) }} />
              <span>{n.toLocaleString()}:</span>
              <span className="tabular-nums text-theme-text">{values[hover.index]?.toLocaleString() ?? 'ended'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});
