/**
 * Type a number and watch both of its sequences.
 */

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Button, readIntegerParam, replaceQuery } from '@sequentyol/ui';
import { formatNumber, parseWholeNumber } from '../lib/format';
import { getNumberFacts, MAX_PASSPORT } from '@sequentyol/math';
import { onAddressChange } from '../lib/router';
import { aliquotView, collatzView } from '../lib/sequences';
import { PassportLink } from './PassportLink';
import { SequenceCard } from './SequenceCard';

/** Both of its sequences are long and climb high. */
const DEFAULT_NUMBER = 330;
const TYPING_PAUSE_MS = 350;

/** Numbers with an unusual sequence. The random button picks from these half of the time. */
const NOTABLE = [
  6, 27, 28, 54, 97, 138, 220, 276, 284, 378, 496, 562, 654, 703, 871, 1184, 1210, 2463, 2620, 6171, 8128, 12496, 14316,
];
const RANDOM_MAX = 9999;

function randomNumber(current: number): number {
  const pick =
    Math.random() < 0.5
      ? (NOTABLE[Math.floor(Math.random() * NOTABLE.length)] ?? DEFAULT_NUMBER)
      : 2 + Math.floor(Math.random() * (RANDOM_MAX - 1));
  return pick === current ? randomNumber(current) : pick;
}

const numberInAddress = () => readIntegerParam('n', MAX_PASSPORT) ?? DEFAULT_NUMBER;

export function Hero() {
  const [n, setN] = useState(numberInAddress);
  const [text, setText] = useState(() => String(n));
  const typed = parseWholeNumber(text, 1, MAX_PASSPORT);

  const show = useCallback((value: number) => {
    setN(value);
    replaceQuery({ n: value });
  }, []);

  useEffect(
    () =>
      onAddressChange(() => {
        if (window.location.pathname !== '/') return;
        const value = numberInAddress();
        setN(value);
        setText(String(value));
      }),
    []
  );

  useEffect(() => {
    if (typed === null || typed === n) return;
    const { pathname } = window.location;
    const timer = window.setTimeout(() => {
      // A link may have changed the address while its page is still loading.
      if (window.location.pathname === pathname) show(typed);
    }, TYPING_PAUSE_MS);
    return () => window.clearTimeout(timer);
  }, [typed, n, show]);

  const collatz = useMemo(() => collatzView(getNumberFacts(n)), [n]);
  const aliquot = useMemo(() => aliquotView(n), [n]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (typed !== null) show(typed);
  };

  const onRandom = () => {
    const value = randomNumber(n);
    setText(String(value));
    show(value);
  };

  return (
    <section className="relative">
      <div className="absolute inset-0 hero-gradient opacity-10" />
      <div className="relative max-w-6xl mx-auto px-4 pt-4 pb-6 md:pt-10 md:pb-12 text-center">
        <h1
          tabIndex={-1}
          className="text-2xl sm:text-4xl lg:text-5xl font-display font-black theme-heading focus:outline-none"
        >
          What happens to your number?
        </h1>
        <p className="mt-1 md:mt-4 text-sm sm:text-base md:text-lg theme-muted">
          Two simple rules turn any number into a sequence. Type a number to see both.
        </p>

        <form onSubmit={onSubmit} className="mt-3 md:mt-6 flex justify-center items-stretch gap-2">
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-label="Your number"
            aria-invalid={typed === null}
            aria-describedby="hero-message"
            value={text}
            maxLength={16}
            onChange={(event) => setText(event.target.value)}
            onFocus={(event) => event.target.select()}
            className="theme-input w-56 sm:w-72 rounded-xl border-2 px-4 py-2 text-3xl font-bold text-center tabular-nums focus:outline-none focus:ring-2"
          />
          <Button onClick={onRandom} className="rounded-xl font-semibold px-5">
            Random
          </Button>
        </form>
        <p id="hero-message" className="mt-1 md:mt-2 h-6 text-sm">
          {typed === null ? (
            <span role="alert" className="theme-heading">
              Type a whole number from 1 to {formatNumber(MAX_PASSPORT)}.
            </span>
          ) : (
            <PassportLink n={typed}>See all facts about {formatNumber(typed)} →</PassportLink>
          )}
        </p>

        <div className="mt-2 md:mt-4 grid gap-3 md:gap-6 md:grid-cols-2">
          <SequenceCard view={collatz} />
          <SequenceCard view={aliquot} />
        </div>
        <p role="status" className="sr-only">
          {`${formatNumber(n)}. Collatz: ${collatz.headline}. Aliquot: ${aliquot.headline}.`}
        </p>
      </div>
    </section>
  );
}
