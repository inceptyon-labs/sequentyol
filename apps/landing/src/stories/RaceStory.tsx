/**
 * Your number against two hard ones. The fewest steps to 1 wins.
 */

import { useMemo, useState } from 'react';
import * as m from 'motion/react-m';
import { Button } from '@sequentyol/ui';
import { computeCollatzSequence } from '@sequentyol/math';
import { useReveal } from '../components/chart/useReveal';
import { formatNumber, plural } from '../lib/format';
import { useNear } from './useNear';

const RIVALS = [27, 871, 97];
const WIDTH = 1000;
const HEIGHT = 56;
const PLACES = ['1st', '2nd', '3rd'];

interface Runner {
  readonly n: number;
  readonly steps: number;
  readonly finishes: boolean;
  readonly line: string;
  readonly y: (step: number) => number;
}

function makeRunner(n: number): Runner {
  const { chain, terminated } = computeCollatzSequence(n);
  const top = Math.log10(Math.max(...chain));
  const y = (step: number) => HEIGHT - 6 - (Math.log10(chain[step] ?? 1) / (top || 1)) * (HEIGHT - 12);
  return { n, steps: chain.length - 1, finishes: terminated, y, line: chain.map((_, i) => `${i ? 'L' : 'M'}${i} ${y(i).toFixed(1)}`).join('') };
}

function Lane({ runner, longest, position }: { runner: Runner; longest: number; position: number }) {
  const at = Math.min(position, runner.steps);
  const scale = WIDTH / Math.max(longest, 1);
  const shape = { d: runner.line, transform: `scale(${scale} 1)`, vectorEffect: 'non-scaling-stroke', fill: 'none' } as const;
  return (
    <div className="relative h-14 min-w-0" aria-hidden="true">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" className="h-full w-full">
        <path {...shape} className="stroke-theme-border" strokeWidth={2} />
        <svg width={at * scale} height={HEIGHT}>
          <path {...shape} className="stroke-theme-collatz" strokeWidth={2} />
        </svg>
      </svg>
      <span
        className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-theme-bg bg-theme-collatz"
        style={{ left: `${(at * scale * 100) / WIDTH}%`, top: `${(runner.y(Math.floor(at)) * 100) / HEIGHT}%` }}
      />
    </div>
  );
}

export function RaceStory({ n }: { n: number }) {
  const { ref, near } = useNear<HTMLElement>('-35% 0px');
  const [run, setRun] = useState(0);
  const runners = useMemo(() => [n, ...RIVALS.filter((rival) => rival !== n).slice(0, 2)].map(makeRunner), [n]);
  const longest = Math.max(...runners.map((runner) => runner.steps));
  const progress = useReveal(`race:${n}:${run}:${near}`, near ? longest * 1.6 : 0);
  const position = near ? progress * longest : 0;

  const done = (runner: Runner) => runner.finishes && position >= runner.steps;
  const ranked = [...runners].sort((a, b) => Number(done(b)) - Number(done(a)) || (done(a) ? a.steps - b.steps : 0));
  const placeOf = (runner: Runner) => PLACES[runners.filter((other) => other.finishes && other.steps < runner.steps).length];

  return (
    <section ref={ref} aria-labelledby="race-title" className="page py-16 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h2 id="race-title" className="title-2">
            Race {formatNumber(n)} to 1
          </h2>
          <p className="lead mt-2">Halve it if it is even. Triple it and add 1 if it is odd. The fewest steps wins.</p>
        </div>
        <Button variant="secondary" onClick={() => setRun(run + 1)} disabled={progress < 1}>
          Race again
        </Button>
      </div>

      <ol className="mt-6 md:mt-8">
        {ranked.map((runner) => (
          <m.li
            key={runner.n}
            layout="position"
            className="grid grid-cols-[1fr_auto] items-center gap-x-4 border-t border-theme-border py-3 sm:grid-cols-[9rem_1fr_7.5rem] sm:gap-x-6"
          >
            <span className="font-display text-xl font-bold tabular-nums theme-heading sm:text-2xl">{formatNumber(runner.n)}</span>
            <span className="order-last col-span-2 sm:order-none sm:col-span-1">
              <Lane runner={runner} longest={longest} position={position} />
            </span>
            <span className="text-right tabular-nums">
              {done(runner) ? (
                <>
                  <strong className="theme-heading">{placeOf(runner)}</strong>{' '}
                  <span className="theme-muted">{plural(runner.steps, 'step')}</span>
                </>
              ) : (
                <span className="theme-muted">step {formatNumber(Math.floor(Math.min(position, runner.steps)))}</span>
              )}
            </span>
          </m.li>
        ))}
      </ol>
      <p className="mt-5">
        <a href={`https://collatz.sequentyol.com/?race=${runners.map((r) => r.n).join(',')}`} className="font-medium theme-link">
          Race up to five numbers in Collatz
        </a>
      </p>
    </section>
  );
}
