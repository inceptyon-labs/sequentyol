/**
 * Web Worker entry: factors one term after another and posts each as it is found.
 */

import { climbStep, findDriver } from '@sequentyol/math';
import { log10Big, PROVEN_PRIME_LIMIT } from './climbMath';
import type { ClimbEnd, ClimbMessage, ClimbRequest } from './climbProtocol';

function post(message: ClimbMessage): void {
  postMessage(message);
}

function climb({ value: first, seen: earlier, maxTerms, budgetMs }: ClimbRequest): ClimbEnd {
  const seen = new Set(earlier);
  let value = first;
  for (let i = 0; i < maxTerms; i++) {
    const step = climbStep(value, budgetMs);
    if (!step) return 'hard';
    post({
      type: 'term',
      term: {
        ...step,
        driver: findDriver(step.factors),
        height: log10Big(value),
        probable: step.factors.some(([prime]) => prime >= PROVEN_PRIME_LIMIT),
      },
    });
    if (step.next === 0n) return 'ended';
    seen.add(value);
    if (seen.has(step.next)) return 'loop';
    value = step.next;
  }
  return 'paused';
}

addEventListener('message', (event: MessageEvent<ClimbRequest>) => {
  post({ type: 'end', end: climb(event.data) });
});
