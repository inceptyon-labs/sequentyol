/**
 * Canvas drawing for the hailstone chart
 */

import type { ThemeColors } from '@sequentyol/ui';
import type { HailstoneScale } from '../../state/types';
import { PADDING, formatTick, makeScales, type ChartScales } from './scales';

export interface HailstoneSeries {
  readonly label: string;
  readonly values: readonly number[];
  readonly color: string;
  readonly primary: boolean;
}

export interface DrawOptions {
  readonly width: number;
  readonly height: number;
  readonly series: readonly HailstoneSeries[];
  readonly scale: HailstoneScale;
  readonly colors: ThemeColors;
  readonly hoverIndex: number | null;
  readonly title: string;
}

export function seriesExtent(series: readonly HailstoneSeries[]): { maxIndex: number; maxValue: number } {
  let maxIndex = 0;
  let maxValue = 1;
  for (const s of series) {
    maxIndex = Math.max(maxIndex, s.values.length - 1);
    for (const v of s.values) if (v > maxValue) maxValue = v;
  }
  return { maxIndex, maxValue };
}

export function scalesFor(o: Pick<DrawOptions, 'width' | 'height' | 'series' | 'scale'>): ChartScales {
  const { maxIndex, maxValue } = seriesExtent(o.series);
  return makeScales(o.width, o.height, maxIndex, maxValue, o.scale);
}

function drawFrame(ctx: CanvasRenderingContext2D, o: DrawOptions, s: ChartScales): void {
  const { width, height, colors } = o;
  const right = width - PADDING.right;
  const bottom = height - PADDING.bottom;

  ctx.strokeStyle = colors.border;
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 2]);
  for (const tick of s.yTicks) {
    const y = s.y(tick);
    ctx.beginPath();
    ctx.moveTo(PADDING.left, y);
    ctx.lineTo(right, y);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  ctx.strokeStyle = colors.muted;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(PADDING.left, PADDING.top);
  ctx.lineTo(PADDING.left, bottom);
  ctx.lineTo(right, bottom);
  ctx.stroke();

  ctx.fillStyle = colors.text;
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const tick of s.yTicks) ctx.fillText(formatTick(tick), PADDING.left - 8, s.y(tick));

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (const tick of s.xTicks) ctx.fillText(String(tick), s.x(tick), bottom + 8);

  ctx.font = '12px sans-serif';
  ctx.fillText('Step', PADDING.left + s.chartWidth / 2, height - 16);
  ctx.save();
  ctx.translate(14, PADDING.top + s.chartHeight / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textBaseline = 'middle';
  ctx.fillText(o.scale === 'log' ? 'Value (log scale)' : 'Value', 0, 0);
  ctx.restore();
}

function drawSeries(ctx: CanvasRenderingContext2D, series: HailstoneSeries, s: ChartScales, colors: ThemeColors): void {
  const { values } = series;
  ctx.strokeStyle = series.color;
  ctx.lineWidth = series.primary ? 2 : 1.5;
  ctx.globalAlpha = series.primary ? 1 : 0.85;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  values.forEach((v, i) => (i === 0 ? ctx.moveTo(s.x(i), s.y(v)) : ctx.lineTo(s.x(i), s.y(v))));
  ctx.stroke();
  ctx.globalAlpha = 1;

  if (!series.primary || values.length > 300) return;
  const radius = values.length > 60 ? 2 : 3.5;
  values.forEach((v, i) => {
    ctx.beginPath();
    ctx.arc(s.x(i), s.y(v), radius, 0, Math.PI * 2);
    ctx.fillStyle = v === 1 || v === 2 || v === 4 ? colors.cycle : i === 0 ? colors.accent : series.color;
    ctx.fill();
  });
}

function drawHover(ctx: CanvasRenderingContext2D, o: DrawOptions, s: ChartScales, index: number): void {
  const x = s.x(index);
  ctx.strokeStyle = o.colors.muted;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(x, PADDING.top);
  ctx.lineTo(x, o.height - PADDING.bottom);
  ctx.stroke();
  ctx.setLineDash([]);

  for (const series of o.series) {
    const v = series.values[index];
    if (v === undefined) continue;
    ctx.beginPath();
    ctx.arc(x, s.y(v), 5, 0, Math.PI * 2);
    ctx.fillStyle = series.color;
    ctx.fill();
    ctx.strokeStyle = o.colors.bg;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

export function drawHailstone(ctx: CanvasRenderingContext2D, o: DrawOptions): void {
  const s = scalesFor(o);
  ctx.fillStyle = o.colors.bg;
  ctx.fillRect(0, 0, o.width, o.height);

  drawFrame(ctx, o, s);
  for (const series of o.series) if (!series.primary) drawSeries(ctx, series, s, o.colors);
  for (const series of o.series) if (series.primary) drawSeries(ctx, series, s, o.colors);
  if (o.hoverIndex !== null) drawHover(ctx, o, s, o.hoverIndex);

  ctx.fillStyle = o.colors.text;
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(o.title, o.width / 2, 12);
}
