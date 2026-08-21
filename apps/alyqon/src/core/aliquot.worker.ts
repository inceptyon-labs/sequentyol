/**
 * Web Worker entry: runs iterateAliquot off the main thread.
 * Loaded via `new Worker(new URL('./aliquot.worker.ts', import.meta.url), { type: 'module' })`.
 */

import { AliquotCache } from './cache';
import { iterateAliquot } from './sequence';
import type { WorkerRequest, WorkerResponse } from './workerProtocol';

const cache = new AliquotCache();

function reply(response: WorkerResponse): void {
  postMessage(response);
}

addEventListener('message', (event: MessageEvent<WorkerRequest>) => {
  const { id, n, maxIterations, maxValue } = event.data;
  try {
    const result = iterateAliquot(n, cache, maxIterations, { maxValue });
    reply({ id, type: 'result', result });
  } catch (error) {
    reply({ id, type: 'error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});
