/**
 * Message shapes shared by the aliquot worker and its main-thread client.
 */

import type { SequenceResult } from '@sequentyol/math';

export interface WorkerRequest {
  id: number;
  n: number;
  maxIterations: number;
  maxValue: number;
}

export type WorkerResponse =
  | { id: number; type: 'result'; result: SequenceResult }
  | { id: number; type: 'error'; error: string };
