/**
 * Runs one climb in its own worker. Terms are handed over in batches, because
 * the first few hundred can arrive within a few milliseconds.
 */

import type { ClimbTerm } from './climbMath';
import type { ClimbEnd, ClimbMessage, ClimbRequest } from './climbProtocol';

const BATCH_MS = 100;

interface ClimbHandlers {
  onTerms: (terms: readonly ClimbTerm[]) => void;
  onEnd: (end: ClimbEnd) => void;
}

/** Returns a function that ends the climb at once and hands over what has arrived. */
export function runClimb(request: ClimbRequest, { onTerms, onEnd }: ClimbHandlers): () => void {
  let batch: ClimbTerm[] = [];
  let timer: number | undefined;
  let worker: Worker | null = null;

  const flush = () => {
    window.clearTimeout(timer);
    timer = undefined;
    if (batch.length === 0) return;
    const terms = batch;
    batch = [];
    onTerms(terms);
  };
  const close = () => {
    if (worker) {
      worker.onmessage = null;
      worker.onerror = null;
      worker.terminate();
      worker = null;
    }
    flush();
  };
  const finish = (end: ClimbEnd) => {
    close();
    onEnd(end);
  };

  try {
    worker = new Worker(new URL('./climb.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    finish('failed');
    return close;
  }
  worker.onmessage = (event: MessageEvent<ClimbMessage>) => {
    if (event.data.type === 'end') {
      finish(event.data.end);
      return;
    }
    batch.push(event.data.term);
    if (event.data.end) {
      finish(event.data.end);
      return;
    }
    timer ??= window.setTimeout(flush, BATCH_MS);
  };
  worker.onerror = () => finish('failed');
  worker.postMessage(request);
  return close;
}
