/**
 * Web Worker entry: factors one term after another and posts each as it is found.
 */

import { climbStep, findDriver } from '@sequentyol/math';
import { log10Big, PROVEN_PRIME_LIMIT } from './climbMath';
import type { ClimbMessage, ClimbRequest } from './climbProtocol';

function post(message: ClimbMessage): void {
  postMessage(message);
}

function climb({ value: first, seen: earlier, maxTerms, budgetMs }: ClimbRequest): void {
  const seen = new Set(earlier);
  let value = first;
  for (let i = 0; i < maxTerms; i++) {
    const step = climbStep(value, budgetMs);
    if (!step) {
      post({ type: 'end', end: 'hard' });
      return;
    }
    seen.add(value);
    const end = step.next === 0n ? 'ended' : seen.has(step.next) ? 'loop' : i === maxTerms - 1 ? 'paused' : null;
    post({
      type: 'term',
      term: {
        ...step,
        driver: findDriver(step.factors),
        height: log10Big(value),
        probable: step.factors.some(([prime]) => prime >= PROVEN_PRIME_LIMIT),
      },
      end,
    });
    if (end) return;
    value = step.next;
  }
}

addEventListener('message', (event: MessageEvent<ClimbRequest>) => {
  climb(event.data);
});
