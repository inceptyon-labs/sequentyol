/**
 * Canvas drawing for the hailstone chart and the race that runs on it
 */

import type { ThemeColors } from '@sequentyol/ui';
import type { HailstoneScale } from '../../state/types';
import { LABEL_HEIGHT, placeLabels } from './labels';
import type { Lane } from './lanes';
import { PADDING, formatTick, makeScales, type ChartScales } from './scales';

export interface HailstoneSeries {
  readonly n: number;
  readonly values: readonly number[];
  readonly lane: Lane;
  readonly racing: boolean;
  /** Shown beside the runner once it has taken its last step */
  readonly result: string;
}

export interface ChartOptions {
  readonly width: number;
  readonly height: number;
  readonly series: readonly HailstoneSeries[];
  readonly scale: HailstoneScale;
  readonly colors: ThemeColors;
  readonly title: string;
}

const FONT = '"Instrument Sans", system-ui, sans-serif';
const MAX_DOTS = 300;

export function scalesFor(o: Pick<ChartOptions, 'width' | 'height' | 'series' | 'scale'>): ChartScales {
  let maxIndex = 0;
  let maxValue = 1;
  for (const { values } of o.series) {
    maxIndex = Math.max(maxIndex, values.length - 1);
    for (const v of values) if (v > maxValue) maxValue = v;
  }
  return makeScales(o.width, o.height, maxIndex, maxValue, o.scale);
}

function drawAxes(ctx: CanvasRenderingContext2D, o: ChartOptions, s: ChartScales): void {
  const { width, height, colors } = o;
  const right = width - PADDING.right;
  const bottom = height - PADDING.bottom;

  ctx.lineWidth = 1;
  ctx.strokeStyle = colors.border;
  ctx.beginPath();
  for (const tick of s.yTicks) {
    const y = Math.round(s.y(tick)) + 0.5;
    ctx.moveTo(PADDING.left, y);
    ctx.lineTo(right, y);
  }
  ctx.stroke();

  ctx.strokeStyle = colors.muted;
  ctx.beginPath();
  ctx.moveTo(PADDING.left, bottom + 0.5);
  ctx.lineTo(right, bottom + 0.5);
  ctx.stroke();

  ctx.fillStyle = colors.muted;
  ctx.font = `11px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const tick of s.yTicks) ctx.fillText(formatTick(tick), PADDING.left - 8, s.y(tick));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (const tick of s.xTicks) ctx.fillText(String(tick), s.x(tick), bottom + 8);

  ctx.font = `12px ${FONT}`;
  ctx.fillText('Step', PADDING.left + s.chartWidth / 2, height - 16);
  ctx.save();
  ctx.translate(14, PADDING.top + s.chartHeight / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textBaseline = 'middle';
  ctx.fillText(o.scale === 'log' ? 'Value (log scale)' : 'Value', 0, 0);
  ctx.restore();

  ctx.fillStyle = colors.text;
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillText(o.title, width / 2, 12);
}

/** Where a runner is after a whole or part step. */
function headAt(values: readonly number[], position: number, s: ChartScales): readonly [number, number] {
  const last = values.length - 1;
  const at = Math.min(position, last);
  const step = Math.floor(at);
  const share = at - step;
  const from = s.y(values[step] as number);
  const to = s.y(values[Math.min(last, step + 1)] as number);
  return [s.x(at), from + (to - from) * share];
}

function drawPath(ctx: CanvasRenderingContext2D, series: HailstoneSeries, position: number, s: ChartScales): void {
  const last = Math.min(Math.floor(position), series.values.length - 1);
  ctx.setLineDash([...series.lane.dash]);
  ctx.beginPath();
  for (let i = 0; i <= last; i++) ctx.lineTo(s.x(i), s.y(series.values[i] as number));
  ctx.lineTo(...headAt(series.values, position, s));
  ctx.stroke();
  ctx.setLineDash([]);
}

/** Everything that stays still while the race runs: axes, title and a faint trace of each full path. */
export function drawBackdrop(ctx: CanvasRenderingContext2D, o: ChartOptions): void {
  const s = scalesFor(o);
  ctx.fillStyle = o.colors.bg;
  ctx.fillRect(0, 0, o.width, o.height);
  drawAxes(ctx, o, s);
  ctx.lineJoin = 'round';
  for (const series of o.series) {
    ctx.strokeStyle = o.colors[series.lane.colorKey];
    ctx.lineWidth = series.racing ? 1 : 1.5;
    ctx.globalAlpha = series.racing ? 0.25 : 0.8;
    drawPath(ctx, series, Infinity, s);
  }
  ctx.globalAlpha = 1;
}

export function drawRunners(ctx: CanvasRenderingContext2D, o: ChartOptions, s: ChartScales, position: number): void {
  const racers = o.series.filter((series) => series.racing);
  ctx.lineJoin = 'round';
  // Steps that are nearly touching need a finer line to stay readable.
  ctx.lineWidth = s.x(1) - s.x(0) < 2 ? 1.5 : 2;
  for (const series of racers) {
    ctx.strokeStyle = o.colors[series.lane.colorKey];
    drawPath(ctx, series, position, s);
  }

  const solo = racers.length === 1 ? racers[0] : undefined;
  if (solo && solo.values.length <= MAX_DOTS) {
    ctx.fillStyle = o.colors[solo.lane.colorKey];
    const radius = solo.values.length > 60 ? 2 : 3.5;
    for (let i = 0; i <= Math.min(position, solo.values.length - 1); i++) {
      dot(ctx, s.x(i), s.y(solo.values[i] as number), radius);
    }
  }

  ctx.font = `600 12px ${FONT}`;
  const requests = o.series.map((series) => {
    const [x, y] = headAt(series.values, series.racing ? position : Infinity, s);
    const ended = position >= series.values.length - 1;
    const text = series.racing && !ended ? series.n.toLocaleString() : `${series.n.toLocaleString()}: ${series.result}`;
    return { text, x, y, width: ctx.measureText(text).width, still: ended || !series.racing };
  });
  const labels = placeLabels(requests, { top: PADDING.top - LABEL_HEIGHT, right: o.width - 4 });

  labels.forEach((label, i) => {
    const color = o.colors[(o.series[i] as HailstoneSeries).lane.colorKey];
    if (label.y - label.top > LABEL_HEIGHT * 2) {
      ctx.strokeStyle = o.colors.muted;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(label.x, label.y);
      ctx.lineTo(label.left > label.x ? label.left - 2 : label.left + label.width + 2, label.top + LABEL_HEIGHT / 2);
      ctx.stroke();
    }
    ringedDot(ctx, label.x, label.y, color, o.colors.bg);
  });

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;
  ctx.strokeStyle = o.colors.bg;
  ctx.fillStyle = o.colors.text;
  for (const { text, left, top } of labels) {
    ctx.strokeText(text, left, top + LABEL_HEIGHT / 2);
    ctx.fillText(text, left, top + LABEL_HEIGHT / 2);
  }
}

export function drawHover(ctx: CanvasRenderingContext2D, o: ChartOptions, s: ChartScales, index: number): void {
  const x = s.x(index);
  ctx.strokeStyle = o.colors.muted;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, PADDING.top);
  ctx.lineTo(x, o.height - PADDING.bottom);
  ctx.stroke();
  for (const { values, lane } of o.series) {
    const v = values[index];
    if (v !== undefined) ringedDot(ctx, x, s.y(v), o.colors[lane.colorKey], o.colors.bg);
  }
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number): void {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function ringedDot(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, ring: string): void {
  ctx.fillStyle = ring;
  dot(ctx, x, y, 7);
  ctx.fillStyle = color;
  dot(ctx, x, y, 5);
}
