import { formatNumber } from '../lib/format';
import { MAX_GUESSES } from './guess';

export function Rules({ n }: { n: number }) {
  return (
    <p className="theme-heading">
      Guess how many steps {formatNumber(n)} takes to reach 1. You have {MAX_GUESSES} guesses, and each one tells you if
      the answer is higher or lower and how close you are.
    </p>
  );
}

export function StepExample() {
  return (
    <div className="text-sm theme-muted">
      <p>
        <strong className="theme-heading">What is a step?</strong> If the number is even, halve it. If it is odd, multiply it by 3 and add 1. Each
        time you do this is one step.
      </p>
      <p className="mt-2">
        Example: 6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1. That is 8 arrows, so 6 takes <strong className="theme-heading">8 steps</strong>.
      </p>
    </div>
  );
}
