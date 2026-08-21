/**
 * Main-thread client for the aliquot worker.
 * Falls back to synchronous iteration when Workers are unavailable.
 */

import { globalCache } from './cache';
import { iterateAliquot } from './sequence';
import type { SequenceResult } from './sequence';
import type { WorkerRequest, WorkerResponse } from './workerProtocol';

interface Pending {
  resolve: (result: SequenceResult) => void;
  reject: (error: Error) => void;
}

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, Pending>();

export const CANCELLED_MESSAGE = 'Computation cancelled';

function getWorker(): Worker | null {
  if (typeof Worker === 'undefined') return null;
  if (worker) return worker;
  try {
    worker = new Worker(new URL('./aliquot.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    return null;
  }
  worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
    const entry = pending.get(event.data.id);
    if (!entry) return;
    pending.delete(event.data.id);
    if (event.data.type === 'result') entry.resolve(event.data.result);
    else entry.reject(new Error(event.data.error));
  };
  worker.onerror = () => {
    rejectAll(new Error('Worker failed'));
    worker?.terminate();
    worker = null;
  };
  return worker;
}

function rejectAll(error: Error): void {
  pending.forEach((entry) => entry.reject(error));
  pending.clear();
}

/**
 * Computes a sequence in the worker, or synchronously if no worker is available.
 */
export function computeAliquot(n: number, maxIterations: number, maxValue: number): Promise<SequenceResult> {
  const w = getWorker();
  if (!w) {
    return Promise.resolve(iterateAliquot(n, globalCache, maxIterations, { maxValue }));
  }
  return new Promise<SequenceResult>((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    const request: WorkerRequest = { id, n, maxIterations, maxValue };
    w.postMessage(request);
  });
}

/**
 * Terminates any in-flight worker computation; pending promises reject.
 */
export function cancelWorkerCompute(): void {
  if (!worker) return;
  worker.terminate();
  worker = null;
  rejectAll(new Error(CANCELLED_MESSAGE));
}
