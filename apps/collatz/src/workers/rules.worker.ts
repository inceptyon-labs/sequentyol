/** Scans a rule off the main thread. */

import { scanRule, type CollatzRule } from '@sequentyol/math';

export interface RuleScanRequest {
  readonly rule: CollatzRule;
  readonly limit: number;
}

addEventListener('message', ({ data }: MessageEvent<RuleScanRequest>) => {
  postMessage(scanRule(data.rule, data.limit));
});
