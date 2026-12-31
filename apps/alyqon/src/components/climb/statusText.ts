/**
 * What the climb is doing, in words.
 */

import { findLoop, isUnsolved, type ClimbTerm } from '../../core/climbMath';
import { budgetMs, TERMS_PER_RUN, type ClimbStatus } from '../../state/climbStore';
import { describeNumber, formatDuration } from '../../utils/bigFormat';

interface ClimbSnapshot {
  readonly start: bigint;
  readonly terms: readonly ClimbTerm[];
  readonly pending: bigint | null;
  readonly status: ClimbStatus;
  readonly budgetLevel: number;
}

const caveat = (terms: readonly ClimbTerm[]): string =>
  terms.some((term) => term.probable) ? ' Some steps use probable primes, so this is not a proof.' : '';

function loopText(terms: readonly ClimbTerm[]): string {
  const loop = findLoop(terms) ?? [];
  const names = loop.map(describeNumber);
  if (loop.length === 1) return `Reached ${names[0]}, a perfect number. The next number is ${names[0]} again, forever.${caveat(terms)}`;
  if (loop.length === 2) {
    return `Reached ${names[0]} and ${names[1]}, a pair of amicable numbers. They lead to each other forever.${caveat(terms)}`;
  }
  return `Reached a loop of ${loop.length} sociable numbers at ${names[0]}. It repeats forever.${caveat(terms)}`;
}

export function statusText({ start, terms, pending, status, budgetLevel }: ClimbSnapshot): string {
  const unsolved = isUnsolved(start) ? `Nobody knows how ${start} ends.` : 'This does not show how the sequence ends.';
  switch (status) {
    case 'idle':
      return '';
    case 'running':
      return isUnsolved(start) ? `Climbing. ${unsolved}` : 'Climbing.';
    case 'stopped':
      return `Stopped at step ${terms.length.toLocaleString()}. ${unsolved}`;
    case 'hard':
      return `Step ${terms.length.toLocaleString()} is hard: it is ${describeNumber(pending ?? 0n)}, and ${formatDuration(budgetMs(budgetLevel))} was not enough to find its factors. ${unsolved}`;
    case 'paused':
      return `Paused after ${terms.length.toLocaleString()} numbers. ${unsolved}`;
    case 'ended':
      return `Reached 1 at step ${(terms.length - 1).toLocaleString()}. The next number is 0, so the sequence ends.${caveat(terms)}`;
    case 'loop':
      return loopText(terms);
    case 'failed':
      return `Something went wrong at step ${terms.length.toLocaleString()}.`;
  }
}

/** Label for the button that resumes the climb, or null when there is nothing to resume. */
export function resumeLabel(status: ClimbStatus, budgetLevel: number): string | null {
  switch (status) {
    case 'hard':
      return `Keep trying for ${formatDuration(budgetMs(budgetLevel + 1))}`;
    case 'paused':
      return `Climb ${TERMS_PER_RUN.toLocaleString()} more`;
    case 'stopped':
      return 'Keep going';
    case 'failed':
      return 'Try again';
    default:
      return null;
  }
}
