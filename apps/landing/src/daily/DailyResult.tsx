import { useEffect, useRef } from 'react';
import { Button, ShareButton } from '@sequentyol/ui';
import { PassportLink } from '../components/PassportLink';
import { formatNumber } from '../lib/format';
import { SITE_ORIGIN } from '../lib/passportPath';
import { shareText } from './guess';

interface DailyResultProps {
  n: number;
  answer: number;
  guesses: readonly number[];
  date: string;
  /** Set when the last guess was just made, not on a reload */
  takeFocus: boolean;
  /** Opens today's number, when the finished one was from an earlier day */
  onNext: (() => void) | null;
}

export function DailyResult({ n, answer, guesses, date, takeFocus, onNext }: DailyResultProps) {
  const result = useRef<HTMLParagraphElement>(null);

  // The guess field is gone, so focus needs somewhere to go.
  useEffect(() => {
    if (takeFocus) result.current?.focus({ preventScroll: true });
  }, [takeFocus]);

  return (
    <>
      <div>
        <p ref={result} tabIndex={-1} className="text-lg font-semibold theme-heading focus:outline-none">
          {guesses.includes(answer) ? 'Correct!' : 'No guesses left.'} {formatNumber(n)} takes {answer} steps.
        </p>
        {onNext ? (
          <Button size="sm" variant="secondary" className="mt-2" onClick={onNext}>
            Play today’s number
          </Button>
        ) : (
          <p className="text-sm theme-muted">The next number comes tomorrow.</p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <ShareButton
          variant="primary"
          size="md"
          label="Share result"
          url={`${SITE_ORIGIN}/`}
          title="Sequentyol daily number"
          text={shareText(guesses, answer, date)}
        />
        <PassportLink n={n}>See all facts about {formatNumber(n)} →</PassportLink>
      </div>
    </>
  );
}
