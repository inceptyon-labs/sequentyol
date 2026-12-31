/**
 * Type a number and watch both of its sequences start from it.
 */

import { useMemo, type CSSProperties, type FormEvent } from 'react';
import { Button } from '@sequentyol/ui';
import { getNumberFacts, MAX_PASSPORT } from '@sequentyol/math';
import { formatNumber } from '../lib/format';
import { aliquotView, collatzView, type SequenceView } from '../lib/sequences';
import { TwinChart } from './chart/TwinChart';
import { PassportLink } from './PassportLink';
import { SEQUENCES } from './sequenceInfo';
import type { YourNumber } from './useYourNumber';

/** Shorter numbers keep the size of a four-digit one. */
const MIN_DIGITS = 4;

function Result({ view }: { view: SequenceView }) {
  const { name, rule, app, url } = SEQUENCES[view.kind];
  const n = formatNumber(view.n);
  return (
    <section aria-label={name} className={`min-w-0 series-${view.kind}`}>
      <h2 className="flex items-center gap-2 font-semibold theme-heading">
        <span aria-hidden="true" className="h-1 w-5 rounded-full bg-[var(--series)]" />
        {name}
      </h2>
      <p className="text-sm theme-muted">{rule}</p>
      <p className="mt-2 text-lg font-semibold leading-snug theme-heading sm:text-xl">{view.headline}</p>
      <p className="text-sm theme-muted sm:min-h-10">
        {view.detail} {view.note}
      </p>
      <a href={url + view.n} className="mt-1 inline-block text-sm font-medium theme-link">
        Open {n} in {app}
      </a>
    </section>
  );
}

export function Hero({ number }: { number: YourNumber }) {
  const { n, text, typed, setText, submit, pickRandom } = number;
  const collatz = useMemo(() => collatzView(getNumberFacts(n)), [n]);
  const aliquot = useMemo(() => aliquotView(n), [n]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    submit();
  };

  return (
    <section className="bg-theme-panel">
      <div className="page grid gap-x-12 gap-y-4 pb-8 pt-5 md:pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:items-end">
        <div className="min-w-0">
          <h1 tabIndex={-1} className="title-1 focus:outline-none">
            What happens to your number?
          </h1>
          <form onSubmit={onSubmit} className="mt-3 flex items-end gap-3 md:mt-5">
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
              className="hero-number"
              style={{ '--digits': Math.max(MIN_DIGITS, text.length) } as CSSProperties}
            />
            <Button variant="secondary" onClick={pickRandom} className="mb-1">
              Random
            </Button>
          </form>
          <p id="hero-message" className="mt-2 min-h-6 text-sm">
            {typed === null ? (
              <span role="alert" className="theme-error">
                Type a whole number from 1 to {formatNumber(MAX_PASSPORT)}.
              </span>
            ) : (
              <PassportLink n={typed}>See all facts about {formatNumber(typed)}</PassportLink>
            )}
          </p>
        </div>

        <div className="order-last grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:order-none">
          <Result view={collatz} />
          <Result view={aliquot} />
        </div>

        <TwinChart collatz={collatz} aliquot={aliquot} className="h-60 sm:h-72 lg:col-span-2 lg:h-[clamp(16rem,44vh,27rem)]" />
        <p role="status" className="sr-only">
          {`${formatNumber(n)}. Collatz: ${collatz.headline}. Aliquot: ${aliquot.headline}.`}
        </p>
      </div>
    </section>
  );
}
