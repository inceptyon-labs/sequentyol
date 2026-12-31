/**
 * Web Worker entry: finds every aliquot loop up to a limit.
 */

import { findAliquotCycles } from '@sequentyol/math';

export type ScanMessage =
  | { readonly type: 'progress'; readonly fraction: number }
  | { readonly type: 'done'; readonly loops: number[][] };

function post(message: ScanMessage): void {
  postMessage(message);
}

addEventListener('message', (event: MessageEvent<number>) => {
  post({ type: 'done', loops: findAliquotCycles(event.data, (fraction) => post({ type: 'progress', fraction })) });
});
