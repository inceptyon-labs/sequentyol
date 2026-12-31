/**
 * Size of each number by step, on a log scale, with the driver stretches below.
 * The pointer or the arrow keys pick the step shown in the readout.
 */

import { useMemo, type KeyboardEvent, type PointerEvent } from 'react';
import { useContainerSize } from '@sequentyol/ui';
import { driverStretches, log10Big } from '../../core/climbMath';
import { useActiveStep, useClimbStore } from '../../state/climbStore';
import { describeNumber } from '../../utils/bigFormat';
import { ChartMarks } from './ChartMarks';
import { EFFECT } from './driverText';
import { chartLayout } from './layout';

const PAGE_STEPS = 10;

export function ClimbChart() {
  const terms = useClimbStore((s) => s.terms);
  const pending = useClimbStore((s) => s.pending);
  const setHoverStep = useClimbStore((s) => s.setHoverStep);
  const setSelectedStep = useClimbStore((s) => s.setSelectedStep);
  const picked = useClimbStore((s) => s.hoverStep !== null || s.selectedStep !== null);
  const active = useActiveStep();
  const { ref, size } = useContainerSize<HTMLDivElement>();

  const heights = useMemo(() => {
    const known = terms.map((term) => term.height);
    return pending === null ? known : [...known, log10Big(pending)];
  }, [terms, pending]);
  const stretches = useMemo(() => driverStretches(terms), [terms]);
  const layout = useMemo(
    () => chartLayout(size.width, size.height, heights.length - 1, heights.reduce((a, b) => Math.max(a, b), 0)),
    [size.width, size.height, heights]
  );
  const lastStep = heights.length - 1;

  const stepFrom = (event: PointerEvent<HTMLDivElement>) =>
    layout.stepAt(event.clientX - event.currentTarget.getBoundingClientRect().left);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target: Record<string, number | null> = {
      ArrowLeft: active - 1,
      ArrowDown: active - 1,
      ArrowRight: active + 1,
      ArrowUp: active + 1,
      PageDown: active - PAGE_STEPS,
      PageUp: active + PAGE_STEPS,
      Home: 0,
      End: lastStep,
      Escape: null,
    };
    const next = target[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setHoverStep(null);
    setSelectedStep(next === null ? null : Math.max(0, Math.min(lastStep, next)));
  };

  const term = terms[active];
  const value = term?.value ?? pending;
  const spoken = value === null ? '' : `Step ${active}, ${describeNumber(value)}${term?.driver ? `, driver ${term.driver.label} ${EFFECT[term.driver.effect].text}` : ''}`;
  const height = heights[active];

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label="Chart of the size of each number by step. Use the arrow keys to move along the steps."
      aria-valuemin={0}
      aria-valuemax={Math.max(0, lastStep)}
      aria-valuenow={active}
      aria-valuetext={spoken}
      className="absolute inset-0 cursor-crosshair touch-pan-y rounded-lg focus-visible:-outline-offset-2"
      onPointerMove={(event) => setHoverStep(stepFrom(event))}
      onPointerLeave={() => setHoverStep(null)}
      onPointerCancel={() => setHoverStep(null)}
      onPointerUp={(event) => setSelectedStep(stepFrom(event))}
      onKeyDown={onKeyDown}
    >
      {size.width > 0 && (
        <svg width={size.width} height={size.height} className="block" aria-hidden="true">
          <ChartMarks layout={layout} heights={heights} stretches={stretches} />
          {picked && height !== undefined && (
            <g>
              <line
                x1={layout.x(active)}
                x2={layout.x(active)}
                y1={layout.top}
                y2={layout.laneTop.fall + layout.laneHeight}
                className="stroke-theme-text"
              />
              <circle cx={layout.x(active)} cy={layout.y(height)} r={5} className="fill-theme-primary stroke-theme-panel" strokeWidth={2} />
            </g>
          )}
        </svg>
      )}
    </div>
  );
}
