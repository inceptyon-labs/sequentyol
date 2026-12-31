/**
 * Scans the current rule in a worker. Changing the rule stops the scan in progress.
 */

import { useEffect, useState } from 'react';
import type { CollatzRule, RuleScan } from '../../core';
import type { RuleScanRequest } from '../../workers/rules.worker';

export type RuleScanState =
  | { readonly status: 'scanning'; readonly previous: RuleScan | null }
  | { readonly status: 'done'; readonly scan: RuleScan }
  | { readonly status: 'failed' };

export function useRuleScan({ multiplier, offset }: CollatzRule, limit: number): RuleScanState {
  const [state, setState] = useState<RuleScanState>({ status: 'scanning', previous: null });

  useEffect(() => {
    setState((last) => ({ status: 'scanning', previous: last.status === 'done' ? last.scan : null }));
    const worker = new Worker(new URL('../../workers/rules.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }: MessageEvent<RuleScan>) => setState({ status: 'done', scan: data });
    worker.onerror = () => setState({ status: 'failed' });
    const request: RuleScanRequest = { rule: { multiplier, offset }, limit };
    worker.postMessage(request);
    return () => worker.terminate();
  }, [multiplier, offset, limit]);

  return state;
}
