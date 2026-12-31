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

/** What came back for one rule and limit; scan is null when it failed. */
interface Settled {
  readonly key: string;
  readonly scan: RuleScan | null;
}

export function useRuleScan({ multiplier, offset }: CollatzRule, limit: number): RuleScanState {
  const key = `${multiplier},${offset},${limit}`;
  const [settled, setSettled] = useState<Settled | null>(null);

  useEffect(() => {
    const worker = new Worker(new URL('../../workers/rules.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }: MessageEvent<RuleScan>) => setSettled({ key, scan: data });
    worker.onerror = () => setSettled({ key, scan: null });
    const request: RuleScanRequest = { rule: { multiplier, offset }, limit };
    worker.postMessage(request);
    return () => worker.terminate();
  }, [key, multiplier, offset, limit]);

  if (settled?.key !== key) return { status: 'scanning', previous: settled?.scan ?? null };
  return settled.scan ? { status: 'done', scan: settled.scan } : { status: 'failed' };
}
