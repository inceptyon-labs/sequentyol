/**
 * Guess how many Collatz steps today's number takes.
 */

import { useState } from 'react';
import { SequenceCard } from '../components/SequenceCard';
import { formatNumber } from '../lib/format';
import { getNumberFacts } from '@sequentyol/math';
import { collatzView } from '../lib/sequences';
import { MAX_STEPS, MIN_STEPS } from './numberForDay';
import { DailyResult } from './DailyResult';
import { streakOn } from './dailyState';
import { isFinished, judgeGuess } from './guess';
import { GuessBoard } from './GuessBoard';
import { GuessForm } from './GuessForm';
import { Rules, StepExample } from './Rules';
import { useDaily } from './useDaily';

const DAY_MS = 86_400_000;
const DATE = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

function Figure({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center">
      <dd className="text-xl font-semibold theme-heading">{formatNumber(value)}</dd>
      <dt className="text-xs theme-muted">{label}</dt>
    </div>
  );
}

export default function DailyNumber() {
  const { today, day, n, answer, guesses, finished, state, guess, playToday } = useDaily();
  const [guessedHere, setGuessedHere] = useState(false);
  const [finishedHere, setFinishedHere] = useState(false);
  const date = DATE.format(day * DAY_MS);
  const latest = guesses[guesses.length - 1];
  const feedback = latest === undefined ? null : judgeGuess(latest, answer);

  const board = <GuessBoard guesses={guesses} answer={answer} />;

  const onGuess = (value: number) => {
    setGuessedHere(true);
    setFinishedHere(isFinished([...guesses, value], answer));
    guess(value);
  };

  return (
    <section aria-labelledby="daily-title" className="max-w-6xl mx-auto px-4 pt-8 md:pt-12">
      <div className="theme-panel rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 id="daily-title" className="text-2xl md:text-3xl font-display font-bold theme-heading">
              Daily number
            </h2>
            <p className="text-sm theme-muted">{date}. Everyone gets the same number.</p>
          </div>
          <dl className="flex gap-6">
            <Figure label="Days in a row" value={streakOn(state, today)} />
            <Figure label="Best" value={state.best} />
            <Figure label="Played" value={state.played} />
          </dl>
        </div>

        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-3 min-w-0">
            <p className="text-6xl font-bold theme-heading">{formatNumber(n)}</p>
            {finished ? (
              <>
                <DailyResult n={n} answer={answer} guesses={guesses} date={date} takeFocus={finishedHere} onNext={today > day ? playToday : null} />
                {board}
              </>
            ) : (
              <>
                <Rules n={n} />
                <GuessForm guesses={guesses} onGuess={onGuess} />
                <StepExample />
              </>
            )}
            {state.lastDay !== null && day < state.lastDay && (
              <p className="text-sm theme-heading">
                You already finished a later day, so this game does not change your days in a row.
              </p>
            )}
          </div>

          {finished ? (
            <SequenceCard view={collatzView(getNumberFacts(n))} heading="h3" />
          ) : (
            <div className="flex flex-col gap-3 min-w-0">
              {board}
              <p className="text-xs theme-muted">
                Very close is within 3 steps, close is within 10, far is within 30. The answer is always from {MIN_STEPS}{' '}
                to {MAX_STEPS}.
              </p>
            </div>
          )}
        </div>
        <p role="status" className="sr-only">
          {guessedHere && !finished && feedback
            ? `${feedback.guess}: the answer is ${feedback.direction}. Your guess is ${feedback.closeness}.`
            : ''}
        </p>
      </div>
    </section>
  );
}
