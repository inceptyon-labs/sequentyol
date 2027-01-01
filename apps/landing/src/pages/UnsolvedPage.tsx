/**
 * 276 and the other starts under 1,000 whose aliquot sequence has no known end.
 */

import { PassportLink } from '../components/PassportLink';
import { formatNumber } from '../lib/format';
import { PAGES } from '../lib/pages';
import { AppLink } from '../lib/router';
import { aliquotView, JOINS_UNSOLVED, UNSOLVED } from '../lib/sequences';
import { FactTable, Guide, GuideSection, Text } from './Guide';

type Start = (typeof UNSOLVED)[number];

/** How far each sequence has been worked out, read from factordb.com on this date. */
const CHECKED_ON = 'December 31, 2026';
const FOLLOWED: Record<Start, { steps: number; digits: number }> = {
  276: { steps: 2171, digits: 217 },
  552: { steps: 1253, digits: 211 },
  564: { steps: 3578, digits: 210 },
  660: { steps: 1206, digits: 215 },
  966: { steps: 1159, digits: 209 },
};

const CHAINS = UNSOLVED.map((n) => ({ n, chain: aliquotView(n).chain }));

/** Which of the five a number runs into, and where. */
const JOINS = JOINS_UNSOLVED.map((n) => {
  for (const value of aliquotView(n).chain) {
    const met = CHAINS.find(({ chain }) => chain.includes(value));
    if (met) return { n, at: value, start: met.n };
  }
  throw new Error(`${n} does not join an unsolved sequence`);
});

const WIDTH = 300;
const HEIGHT = 110;
const TOP_DIGITS = 12.5;
const LONGEST = Math.max(...CHAINS.map(({ chain }) => chain.length - 1));

/** Every chart has the same axes, so the climbs can be compared. */
function Climb({ n, chain }: { n: number; chain: readonly number[] }) {
  const x = (step: number) => (step / LONGEST) * WIDTH;
  const y = (value: number) => HEIGHT - (Math.log10(value) / TOP_DIGITS) * HEIGHT;
  const line = chain.map((value, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(value).toFixed(1)}`).join('');
  const steps = chain.length - 1;
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={`The aliquot sequence of ${n} passes 1 trillion at step ${steps}.`}
      className="mt-3 w-full"
    >
      <path d={`${line}L${x(steps).toFixed(1)} ${HEIGHT}L0 ${HEIGHT}Z`} className="fill-theme-aliquot-tint" />
      <path d={line} fill="none" strokeWidth={2} strokeLinejoin="round" className="stroke-theme-aliquot" />
    </svg>
  );
}

export default function UnsolvedPage() {
  return (
    <Guide
      title="276 and the other unsolved aliquot sequences"
      lead="Add up all the divisors of 276 except 276 itself and you get 396. Do the same with 396 and you get 696. Nobody knows whether this ever stops. It is the smallest number with that problem."
    >
      <GuideSection title="Five numbers under 1,000">
        <Text>
          Most aliquot sequences end. They reach a prime, then 1, then 0, or they run into a perfect, amicable or sociable
          number and repeat. For 276, 552, 564, 660 and 966 nobody has found an end. They are called the Lehmer five, after
          the mathematician D. H. Lehmer.
        </Text>
        <ul className="mt-8 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {CHAINS.map(({ n, chain }) => (
            <li key={n} className="border-t border-theme-border pt-4">
              <h3 className="font-display text-3xl font-bold tabular-nums theme-heading">{n}</h3>
              <p className="theme-muted">Passes 1 trillion at step {chain.length - 1}</p>
              <Climb n={n} chain={chain} />
              <p className="mt-2 text-sm tabular-nums theme-muted">{chain.slice(0, 6).map(formatNumber).join(' → ')} → …</p>
              <p className="mt-2 flex flex-wrap gap-x-5 text-sm font-medium">
                <a href={`https://alyqon.sequentyol.com/?climb=${n}`} className="theme-link">
                  Climb {n} in Alyqon
                </a>
                <PassportLink n={n}>Facts about {n}</PassportLink>
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm theme-muted">
          All five charts have the same scale. The width is {LONGEST} steps and the height is the number of digits.
        </p>
      </GuideSection>

      <GuideSection title="How far people have followed them">
        <Text>
          Each step needs the prime factors of the last number. These numbers now have more than 200 digits, and factoring
          numbers that long can take computers a long time.
        </Text>
        <FactTable
          caption={`The start counts as step 0. Read from FactorDB on ${CHECKED_ON}.`}
          columns={['Start', 'Steps so far', 'Digits of the last number']}
          rows={UNSOLVED.map((n) => [n, formatNumber(FOLLOWED[n].steps), FOLLOWED[n].digits])}
        />
        <p className="mt-3 text-sm">
          <a href="https://factordb.com/sequences.php?se=1&aq=276&action=last20" className="theme-link">
            See the latest terms of 276 on FactorDB
          </a>
        </p>
      </GuideSection>

      <GuideSection title="Seven more that join them">
        <Text>
          Seven other numbers under 1,000 are unsolved too, because their sequences run into one of the five. If one of the
          five is solved, these are solved with it.
        </Text>
        <FactTable
          caption="Where each one joins"
          columns={['Start', 'Joins the sequence of', 'At the number']}
          rows={JOINS.map(({ n, at, start }) => [
            <PassportLink key={n} n={n}>
              {n}
            </PassportLink>,
            start,
            formatNumber(at),
          ])}
        />
      </GuideSection>

      <GuideSection title="Does every sequence end?">
        <Text>
          The Catalan–Dickson conjecture says so: every aliquot sequence either reaches 1 or ends up repeating. Eugène Catalan
          proposed it in 1888 and Leonard Dickson corrected it in 1913. Nobody has proved it. Richard Guy and John
          Selfridge doubted it and thought that some sequences grow forever.
        </Text>
        <Text>
          Long climbs can still end. The sequence of <PassportLink n={840}>840</PassportLink> grows to a number of 49 digits,
          then falls. It reaches the prime 601 at step 746, and after that 1 and 0.
        </Text>
        <Text>
          The sequences that end in a loop are on the page about{' '}
          <AppLink href={PAGES.families.path} className="theme-link">
            perfect, amicable and sociable numbers
          </AppLink>
          .
        </Text>
      </GuideSection>

      <GuideSection title="Sources">
        <ul className="mt-4 list-disc space-y-1 pl-5">
          <li>
            <a href="https://oeis.org/A131884" className="theme-link">
              OEIS A131884
            </a>
            , the numbers whose sequence has no known end
          </li>
          <li>
            <a href="https://oeis.org/A045477" className="theme-link">
              OEIS A045477
            </a>
            , the full sequence of 840
          </li>
          <li>
            <a href="https://mathworld.wolfram.com/CatalansAliquotSequenceConjecture.html" className="theme-link">
              MathWorld on the conjecture
            </a>
          </li>
        </ul>
      </GuideSection>
    </Guide>
  );
}
