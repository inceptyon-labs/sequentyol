/**
 * One row per guess: where the answer is and how close the guess was.
 */

import * as m from 'motion/react-m';
import { useMotionReady } from '@sequentyol/ui';
import { isFinished, judgeGuess, MAX_GUESSES } from './guess';

const LEVELS = [1, 2, 3, 4, 5];

const DIRECTIONS = { higher: '↑ Higher', lower: '↓ Lower' } as const;

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

export function GuessBoard({ guesses, answer }: { guesses: readonly number[]; answer: number }) {
  const ready = useMotionReady();
  const rows = isFinished(guesses, answer) ? guesses.length : MAX_GUESSES;
  return (
    <ol aria-label="Your guesses" className="flex flex-col gap-1.5">
      {Array.from({ length: rows }, (_, i) => {
        const guess = guesses[i];
        if (guess === undefined) {
          return (
            <li key={i} className="h-11 px-3 rounded-lg bg-theme-hover flex items-center text-sm theme-muted">
              Guess {i + 1}
            </li>
          );
        }
        const { direction, closeness, level } = judgeGuess(guess, answer);
        return (
          <li key={i} className="h-11 px-3 rounded-lg theme-panel grid grid-cols-[3rem_5.5rem_1fr_auto] items-center gap-2 text-sm">
            <span className="text-lg font-semibold tabular-nums">{guess}</span>
            <span>{direction ? DIRECTIONS[direction] : 'Correct'}</span>
            <span className="theme-muted">{direction && capitalize(closeness)}</span>
            <span aria-hidden="true" className="flex gap-0.5">
              {LEVELS.map((step) => (
                <span key={step} className="h-3 w-4 overflow-hidden rounded-sm bg-theme-border">
                  {step <= level && (
                    <m.span
                      className="block h-full origin-left bg-theme-primary"
                      initial={ready ? { scaleX: 0 } : false}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.12, delay: step * 0.07, ease: 'linear' }}
                    />
                  )}
                </span>
              ))}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
