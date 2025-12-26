/**
 * Web Worker for heavy aliquot sequence computation
 * Offloads expensive calculations to prevent UI blocking
 */

import type { SequenceResult } from './sequence';

interface WorkerMessage {
  type: 'compute';
  n: number;
  maxIterations?: number;
}

interface WorkerResponse {
  type: 'result' | 'error';
  result?: SequenceResult;
  error?: string;
}

// Worker code
const workerCode = `
// Import types and functions (inlined for worker)
function aliquotSum(n) {
  if (n <= 1) return 0;
  let sum = 1;
  const sqrtN = Math.floor(Math.sqrt(n));
  for (let i = 2; i <= sqrtN; i++) {
    if (n % i === 0) {
      sum += i;
      const complement = n / i;
      if (complement !== n && complement !== i) {
        sum += complement;
      }
    }
  }
  return sum;
}

class AliquotCache {
  constructor(maxSize = 10000) {
    this.cache = new Map();
    this.maxSize = maxSize;
  }

  get(n) {
    const cached = this.cache.get(n);
    if (cached !== undefined) return cached;
    const value = aliquotSum(n);
    this.set(n, value);
    return value;
  }

  set(n, value) {
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
      }
    }
    this.cache.set(n, value);
  }
}

function iterateAliquot(n, cache, maxIterations = 256) {
  if (n <= 0) {
    return { chain: [n], cycle: null, terminated: true, perfect: false };
  }

  const chain = [n];
  const seen = new Map();
  seen.set(n, 0);
  let current = n;
  let perfect = false;

  for (let i = 0; i < maxIterations; i++) {
    const s = cache.get(current);

    if (current === 1 && s === 0) {
      chain.push(0);
      return { chain, cycle: null, terminated: true, perfect: false };
    }

    if (s === current) {
      perfect = true;
      return { chain, cycle: [current], terminated: false, perfect: true };
    }

    const seenIndex = seen.get(s);
    if (seenIndex !== undefined) {
      const cycle = chain.slice(seenIndex);
      return { chain, cycle, terminated: false, perfect: false };
    }

    chain.push(s);
    seen.set(s, chain.length - 1);
    current = s;

    if (s === 0) {
      return { chain, cycle: null, terminated: true, perfect: false };
    }
  }

  return { chain, cycle: null, terminated: false, perfect: false };
}

const cache = new AliquotCache();

self.onmessage = (e) => {
  const { type, n, maxIterations } = e.data;

  if (type === 'compute') {
    try {
      const result = iterateAliquot(n, cache, maxIterations);
      self.postMessage({ type: 'result', result });
    } catch (error) {
      self.postMessage({
        type: 'error',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
};
`;

/**
 * Creates a Web Worker for aliquot computation
 */
export function createAliquotWorker(): Worker {
  const blob = new Blob([workerCode], { type: 'application/javascript' });
  const workerUrl = URL.createObjectURL(blob);
  return new Worker(workerUrl);
}

/**
 * Computes aliquot sequence using Web Worker
 * @param n - starting number
 * @param maxIterations - max iterations
 * @returns promise resolving to sequence result
 */
export function computeInWorker(
  n: number,
  maxIterations = 256
): Promise<SequenceResult> {
  return new Promise((resolve, reject) => {
    const worker = createAliquotWorker();

    worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
      const { type, result, error } = e.data;

      if (type === 'result' && result) {
        resolve(result);
      } else if (type === 'error') {
        reject(new Error(error || 'Worker computation failed'));
      }

      worker.terminate();
    };

    worker.onerror = (error) => {
      reject(new Error(error.message || 'Worker error'));
      worker.terminate();
    };

    const message: WorkerMessage = { type: 'compute', n, maxIterations };
    worker.postMessage(message);
  });
}

/**
 * Determines if computation should use worker based on input size
 * @param n - starting number
 * @param chainLength - expected chain length
 * @returns true if worker should be used
 */
export function shouldUseWorker(n: number, chainLength = 0): boolean {
  return n > 1e6 || chainLength > 256;
}
