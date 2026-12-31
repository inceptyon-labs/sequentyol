/**
 * Line chart of one sequence. Hover, drag or use the arrow keys to read values.
 */

import { useId, useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useContainerSize } from '@sequentyol/ui';
import { formatNumber } from '../../lib/format';
import type { SequenceView } from '../../lib/sequences';
import { layoutChart, type ChartLayout } from './scale';

interface SequenceChartProps {
  view: SequenceView;
  label: string;
  /** Share of the line to draw, from 0 to 1 */
  progress: number;
  className: string;
}

const MAX_DOTS = 14;
const LABEL_EDGE = 60;
const START_LABEL_WIDTH = 80;

const END_LABELS = { loop: 'repeats forever', cut: 'keeps going' } as const;

const KEY_MOVES: Readonly<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowDown: -1,
  ArrowRight: 1,
  ArrowUp: 1,
  PageDown: -10,
  PageUp: 10,
  Home: -Infinity,
  End: Infinity,
};

export function SequenceChart({ view, label, progress, className }: SequenceChartProps) {
  const { values, peakIndex, ending } = view;
  const last = values.length - 1;
  const { ref, size } = useContainerSize<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const clipId = useId();
  const layout = useMemo(
    () => (size.width > 0 ? layoutChart(values, size.width, size.height) : null),
    [values, size.width, size.height]
  );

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

  const moving = progress < 1;
  const head = Math.floor(progress * last);
  const headX = layout ? layout.x(progress * last) : 0;
  const heightAt = (index: number) => layout?.y(values[Math.min(index, last)] ?? 0) ?? 0;
  const headY = heightAt(head) + (heightAt(head + 1) - heightAt(head)) * (progress * last - head);
  // While the line is drawn the label follows its end; afterwards it stays at the highest value.
  const labelled = moving ? head : peakIndex;

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={current ?? 0}
      aria-valuetext={`Step ${current ?? 0}: ${formatNumber(values[current ?? 0] ?? 0)}`}
      className={`relative select-none touch-pan-y rounded-md ${className}`}
      onPointerMove={pointTo}
      onPointerDown={pointTo}
      onPointerLeave={() => setActive(null)}
      onFocus={(event) => event.currentTarget.matches(':focus-visible') && setActive(0)}
      onBlur={() => setActive(null)}
      onKeyDown={onKeyDown}
    >
      {layout && (
        <svg width={size.width} height={size.height} aria-hidden="true" className="block text-[11px]">
          {layout.ticks.map((tick) => (
            <g key={tick.label}>
              <line x1={layout.left} x2={layout.right} y1={tick.y} y2={tick.y} className="stroke-theme-border" />
              <text x={layout.left - 6} y={tick.y + 4} textAnchor="end" className="fill-theme-muted tabular-nums">
                {tick.label}
              </text>
            </g>
          ))}
          <text x={layout.left} y={size.height - 4} className="fill-theme-muted">
            start
          </text>
          {headX > layout.left + START_LABEL_WIDTH && (
            <text x={headX} y={size.height - 4} textAnchor="end" className="fill-theme-muted tabular-nums">
              {moving || ending === 'end' ? `step ${formatNumber(head)}` : END_LABELS[ending]}
            </text>
          )}

          <clipPath id={clipId}>
            <rect width={moving ? headX : size.width} height={size.height} />
          </clipPath>
          <g clipPath={`url(#${clipId})`}>
            <path d={layout.line} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className="stroke-[var(--series)]" />
            {values.length <= MAX_DOTS &&
              values.map((value, i) => (
                <circle key={i} cx={layout.x(i)} cy={layout.y(value)} r={3} className="fill-[var(--series)]" />
              ))}
          </g>

          {current !== null && (
            <line x1={layout.x(current)} x2={layout.x(current)} y1={0} y2={layout.bottom} className="stroke-theme-muted" />
          )}
          {labelled !== null && current === null && (
            <ValueLabel
              x={moving ? headX : layout.x(labelled)}
              y={moving ? headY : heightAt(labelled)}
              text={formatNumber(values[labelled] ?? 0)}
              layout={layout}
              ahead={moving}
            />
          )}
          <circle
            cx={current === null ? headX : layout.x(current)}
            cy={current === null ? headY : heightAt(current)}
            r={5}
            strokeWidth={2}
            className="fill-[var(--series)] stroke-theme-panel"
          />
        </svg>
      )}
      {layout && current !== null && (
        <div
          aria-hidden="true"
          className="absolute top-0 pointer-events-none whitespace-nowrap rounded-md px-2 py-1 text-xs theme-panel shadow"
          style={{
            left: layout.x(current),
            transform: `translateX(${current / Math.max(last, 1) < 0.5 ? '8px' : 'calc(-100% - 8px)'})`,
          }}
        >
          <strong>{formatNumber(values[current] ?? 0)}</strong> <span className="theme-muted">step {current}</span>
        </div>
      )}
    </div>
  );
}

interface ValueLabelProps {
  x: number;
  y: number;
  text: string;
  layout: ChartLayout;
  /** Puts the text to the right of the dot, where nothing is drawn yet */
  ahead: boolean;
}

function ValueLabel({ x, y, text, layout, ahead }: ValueLabelProps) {
  const nearEnd = x > layout.right - LABEL_EDGE;
  const anchor = nearEnd ? 'end' : ahead || x < layout.left + LABEL_EDGE ? 'start' : 'middle';
  return (
    <g>
      <circle cx={x} cy={y} r={5} strokeWidth={2} className="fill-[var(--series)] stroke-theme-panel" />
      <text x={x} y={y - 9} textAnchor={anchor} className="fill-theme-text font-semibold tabular-nums">
        {text}
      </text>
    </g>
  );
}
