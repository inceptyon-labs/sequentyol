/**
 * Hailstone chart: the sequence as a line chart, with optional overlays
 */

import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { useContainerSize, useTheme, type ThemeColors } from '@sequentyol/ui';
import { useCollatzStore } from '../state/store';
import type { CollatzResult } from '../core';
import { drawHailstone, scalesFor, type HailstoneSeries } from './hailstone/draw';

const COMPARE_KEYS: readonly (keyof ThemeColors)[] = [
  'primary',
  'perfect',
  'cycle',
  'sociable',
  'amicable',
  'colossallyAbundant',
];

interface Hover {
  readonly index: number;
  readonly x: number;
  readonly y: number;
}

function buildSeries(
  current: CollatzResult | null,
  compared: readonly number[],
  sequences: Map<number, CollatzResult>,
  colors: ThemeColors
): HailstoneSeries[] {
  const out: HailstoneSeries[] = [];
  if (current) {
    out.push({ label: current.startValue.toLocaleString(), values: current.chain, color: colors.accent, primary: true });
  }
  compared.forEach((n, i) => {
    const seq = sequences.get(n);
    if (!seq || n === current?.startValue) return;
    const key = COMPARE_KEYS[i % COMPARE_KEYS.length] ?? 'primary';
    out.push({ label: n.toLocaleString(), values: seq.chain, color: colors[key], primary: false });
  });
  return out;
}

function describe(current: CollatzResult | null, series: readonly HailstoneSeries[]): string {
  const main = current
    ? `Hailstone chart for ${current.startValue.toLocaleString()}: ${current.totalStoppingTime} steps to 1, peak ${current.peak.toLocaleString()}.`
    : 'Hailstone comparison chart.';
  const others = series.filter((s) => !s.primary).map((s) => s.label);
  return others.length > 0 ? `${main} Compared with ${others.join(', ')}.` : main;
}

export function HailstoneChart() {
  const { ref, size } = useContainerSize<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { themeColors } = useTheme();
  const currentSequence = useCollatzStore((s) => s.currentSequence);
  const sequences = useCollatzStore((s) => s.sequences);
  const comparedNumbers = useCollatzStore((s) => s.comparedNumbers);
  const hailstoneScale = useCollatzStore((s) => s.hailstoneScale);
  const [hover, setHover] = useState<Hover | null>(null);

  const series = useMemo(
    () => buildSeries(currentSequence, comparedNumbers, sequences, themeColors),
    [currentSequence, comparedNumbers, sequences, themeColors]
  );
  const title = currentSequence
    ? `Hailstone sequence for ${currentSequence.startValue.toLocaleString()}`
    : 'Hailstone comparison';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size.width === 0 || size.height === 0 || series.length === 0) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(size.width * dpr);
    canvas.height = Math.round(size.height * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawHailstone(ctx, {
      width: size.width,
      height: size.height,
      series,
      scale: hailstoneScale,
      colors: themeColors,
      hoverIndex: hover?.index ?? null,
      title,
    });
  }, [series, hailstoneScale, themeColors, size.width, size.height, hover, title]);

  const handleMouseMove = (e: MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const scales = scalesFor({ width: size.width, height: size.height, series, scale: hailstoneScale });
    setHover({ index: scales.indexAt(x), x, y });
  };

  if (series.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-theme-bg">
        <p className="text-theme-muted">Compute a sequence to see the hailstone chart</p>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative w-full h-full bg-theme-bg overflow-hidden">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={describe(currentSequence, series)}
        className="block"
        style={{ width: size.width, height: size.height }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHover(null)}
      />
      {series.length > 1 && (
        <ul className="absolute top-2 right-3 flex flex-wrap justify-end gap-2 text-xs" aria-label="Series">
          {series.map((s) => (
            <li key={s.label} className="flex items-center gap-1 rounded-full px-2 py-0.5 theme-chip">
              <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              {s.label}
            </li>
          ))}
        </ul>
      )}
      {hover && (
        <div
          className="absolute pointer-events-none rounded-md px-2 py-1 text-xs shadow theme-panel"
          style={{ left: Math.min(hover.x + 12, size.width - 170), top: Math.min(hover.y + 12, size.height - 80) }}
        >
          <div className="font-medium text-theme-text">Step {hover.index}</div>
          {series.map((s) => {
            const v = s.values[hover.index];
            return (
              <div key={s.label} className="flex items-center gap-1 text-theme-muted">
                <span aria-hidden="true" className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                <span>{s.label}:</span>
                <span className="font-mono text-theme-text">{v === undefined ? 'ended' : v.toLocaleString()}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
