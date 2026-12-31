/**
 * Both sequences of one number as two lines from the same point. Hover, drag or
 * use the arrow keys to read the values.
 */

import { useId, useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useContainerSize } from '@sequentyol/ui';
import { formatNumber } from '../../lib/format';
import type { SequenceView } from '../../lib/sequences';
import { SEQUENCES } from '../sequenceInfo';
import { KEY_MOVES } from './keys';
import { layoutTwin, type TwinLayout, type TwinLine } from './twin';
import { useReveal } from './useReveal';

interface TwinChartProps {
  collatz: SequenceView;
  aliquot: SequenceView;
  className: string;
}

const LABEL_EDGE = 60;
const LABEL_HEIGHT = 18;
const LABEL_WIDTH = 100;

function readAt(line: TwinLine, step: number): string {
  const value = line.values[step];
  return value === undefined ? 'ended' : formatNumber(value);
}

export function TwinChart({ collatz, aliquot, className }: TwinChartProps) {
  const { ref, size } = useContainerSize<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const clipId = useId();
  const layout = useMemo(
    () => (size.width > 0 ? layoutTwin([collatz, aliquot], size.width, size.height) : null),
    [collatz, aliquot, size.width, size.height]
  );
  const progress = useReveal(`twin:${collatz.n}`, Math.max(collatz.values.length, aliquot.values.length));

  const last = layout?.last ?? 0;
  const clamp = (index: number) => Math.min(last, Math.max(0, Math.round(index)));
  const current = active === null ? null : clamp(active);

  const pointTo = (event: PointerEvent<HTMLDivElement>) => {
    if (!layout) return;
    const x = event.clientX - event.currentTarget.getBoundingClientRect().left;
    setActive(clamp(((x - layout.left) / (layout.right - layout.left)) * last));
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const move = KEY_MOVES[event.key];
    if (move === undefined) return;
    event.preventDefault();
    setActive(clamp((current ?? 0) + move));
  };

  const spoken = (step: number) =>
    `Step ${step}. ${(layout?.lines ?? []).map((line) => `${SEQUENCES[line.kind].name}: ${readAt(line, step)}`).join('. ')}`;

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={`Both sequences of ${formatNumber(collatz.n)}`}
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={current ?? 0}
      aria-valuetext={spoken(current ?? 0)}
      className={`relative min-w-0 touch-pan-y select-none rounded-md ${className}`}
      onPointerMove={pointTo}
      onPointerDown={pointTo}
      onPointerLeave={() => setActive(null)}
      onFocus={(event) => event.currentTarget.matches(':focus-visible') && setActive(0)}
      onBlur={() => setActive(null)}
      onKeyDown={onKeyDown}
    >
      {layout && (
        <svg width={size.width} height={size.height} aria-hidden="true" className="block text-xs">
          {layout.ticks.map((tick) => (
            <g key={tick.label}>
              <line x1={layout.left} x2={layout.right} y1={tick.y} y2={tick.y} className="stroke-theme-border" />
              <text x={layout.left - 6} y={tick.y + 4} textAnchor="end" className="fill-theme-muted tabular-nums">
                {tick.label}
              </text>
            </g>
          ))}
          <clipPath id={clipId}>
            <rect width={progress < 1 ? layout.x(progress * last) : size.width} height={size.height} />
          </clipPath>
          <g clipPath={`url(#${clipId})`} fill="none" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
            {layout.lines.map((line) => (
              <path key={line.kind} d={line.path} className={`series-${line.kind} stroke-[var(--series)]`} />
            ))}
          </g>
          {current !== null && (
            <line x1={layout.x(current)} x2={layout.x(current)} y1={0} y2={layout.bottom} className="stroke-theme-muted" />
          )}
          {layout.lines.map((line) => (
            <Head key={line.kind} line={line} layout={layout} position={current ?? progress * last} />
          ))}
          {progress === 1 && current === null && <Labels layout={layout} />}
        </svg>
      )}
      {layout && current !== null && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 whitespace-nowrap rounded-md px-3 py-2 text-sm shadow theme-panel"
          style={{
            left: layout.x(current),
            transform: `translateX(${current / Math.max(last, 1) < 0.5 ? '10px' : 'calc(-100% - 10px)'})`,
          }}
        >
          <p className="theme-muted">Step {current}</p>
          {layout.lines.map((line) => (
            <p key={line.kind} className={`flex items-center gap-2 series-${line.kind}`}>
              <span className="h-1 w-3 rounded-full bg-[var(--series)]" />
              <span className="font-semibold tabular-nums">{readAt(line, current)}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

/** The dot where a line has got to; it waits at the end once the line is finished. */
function Head({ line, layout, position }: { line: TwinLine; layout: TwinLayout; position: number }) {
  const at = Math.min(position, line.values.length - 1);
  const step = Math.floor(at);
  const from = layout.y(line.values[step] ?? 0);
  const to = layout.y(line.values[Math.min(step + 1, line.values.length - 1)] ?? 0);
  return (
    <circle
      cx={layout.x(at)}
      cy={from + (to - from) * (at - step)}
      r={5.5}
      strokeWidth={2}
      className={`series-${line.kind} fill-[var(--series)] stroke-theme-panel`}
    />
  );
}

function anchorAt(x: number, { left, right }: TwinLayout) {
  if (x > right - LABEL_EDGE) return 'end';
  return x < left + LABEL_EDGE ? 'start' : 'middle';
}

function Labels({ layout }: { layout: TwinLayout }) {
  const peaks = layout.lines.flatMap(({ kind, peak, values }) =>
    peak === null ? [] : [{ kind, x: layout.x(peak), y: layout.y(values[peak] ?? 0) - 10, text: formatNumber(values[peak] ?? 0) }]
  );
  const ends = layout.lines.map(({ values, endText }) => ({ x: layout.x(values.length - 1), text: endText }));
  const [first, second] = peaks;
  const collide = first && second && Math.abs(first.x - second.x) < LABEL_WIDTH && Math.abs(first.y - second.y) < LABEL_HEIGHT;
  const [a, b] = ends;
  const oneEnd = a && b && Math.abs(a.x - b.x) < LABEL_WIDTH;
  const shownEnds = oneEnd ? [a.x > b.x ? a : b] : ends;

  return (
    <g className="tabular-nums">
      {peaks.map(({ kind, x, y, text }, i) => (
        <text
          key={kind}
          x={x}
          y={Math.max(12, collide && i === 1 ? y + LABEL_HEIGHT * 2 : y)}
          textAnchor={anchorAt(x, layout)}
          className="fill-theme-text text-sm font-semibold"
        >
          {text}
        </text>
      ))}
      {shownEnds.map(({ x, text }) => (
        <text key={x} x={x} y={layout.bottom + 17} textAnchor={anchorAt(x, layout)} className="fill-theme-muted">
          {text}
        </text>
      ))}
    </g>
  );
}
