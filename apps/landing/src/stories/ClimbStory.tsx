/**
 * 276: a sequence that nobody has seen the end of.
 */

import { LongNumber } from '@sequentyol/ui';
import { PAGES } from '../lib/pages';
import { AppLink } from '../lib/router';
import { LAST_TERM, TERM_SIZES } from './climb276';

const WIDTH = 1000;
const HEIGHT = 300;
const STEPS = TERM_SIZES.length - 1;
const TOP = Math.max(...TERM_SIZES);

const x = (step: number) => (step / STEPS) * WIDTH;
const y = (size: number) => HEIGHT - (size / TOP) * (HEIGHT - 8);
const LINE = TERM_SIZES.map((size, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(size).toFixed(1)}`).join('');
const DIGITS = LAST_TERM.toString().length;

export function ClimbStory() {
  return (
    <section aria-labelledby="climb-title" className="overflow-hidden pt-16 md:pt-24">
      <div className="page grid gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <h2 id="climb-title" className="title-2">
          Nobody knows how 276 ends
        </h2>
        <div>
          <p className="theme-muted sm:text-lg">
            Keep adding up its divisors and it grows, shrinks, then grows again. After {STEPS} steps it has {DIGITS} digits:
          </p>
          <p className="mt-3 text-lg font-semibold tabular-nums theme-heading sm:text-xl">
            <LongNumber value={LAST_TERM} />
          </p>
          <p className="mt-4">
            <a href="https://alyqon.sequentyol.com/?climb=276" className="font-medium theme-link">
              Climb further in Alyqon
            </a>
          </p>
          <p className="mt-2">
            <AppLink href={PAGES.unsolved.path} className="font-medium theme-link">
              Four more numbers like 276
            </AppLink>
          </p>
        </div>
      </div>
      <div className="mt-8">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={`Line chart of the size of each term. It climbs from 3 digits to 28, falls back to 15, then climbs to ${DIGITS}.`}
          className="block h-52 w-full md:h-80"
        >
          <path d={`${LINE}L${WIDTH} ${HEIGHT}L0 ${HEIGHT}Z`} className="fill-theme-aliquot-tint" />
          <path d={LINE} fill="none" strokeWidth={2.5} vectorEffect="non-scaling-stroke" className="stroke-theme-aliquot" />
        </svg>
        <div className="bg-theme-aliquot-tint">
          <p className="page flex justify-between pb-3 text-sm theme-heading">
            <span>Step 0: 276</span>
            <span>Step {STEPS}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
