/**
 * Rule lab: swap 3n + 1 for another rule and see where the numbers end up
 */

import { useMemo, useState } from 'react';
import { Input, Panel } from '@sequentyol/ui';
import { useCollatzStore } from '../state/store';
import { followRule, type RulePath } from '../core';
import { SequenceChain } from './sequence/SequenceChain';
import { formatNumber, formatRule } from './rules/format';
import { LoopTable } from './rules/LoopTable';
import { PathPlot } from './rules/PathPlot';
import { RuleControls, type ScanLimit } from './rules/RuleControls';
import { useRuleScan } from './rules/useRuleScan';

const DEFAULT_START = '7';
const LISTED_VALUES = 500;

function parseStart(raw: string): number | null {
  const value = Number(raw);
  return /^-?\d+$/.test(raw.trim()) && Number.isSafeInteger(value) ? value : null;
}

function describePath(start: number, { values, outcome, cycleStart }: RulePath): string {
  const name = formatNumber(start);
  const steps = (values.length - 1).toLocaleString();
  if (outcome === 'escaped') {
    return `${name} passes the exact-number limit on step ${values.length.toLocaleString()}. This page cannot follow it any further.`;
  }
  if (outcome === 'unresolved' || cycleStart === null) return `${name} is still going after ${steps} steps.`;
  const length = values.length - cycleStart;
  const loop = `a loop of ${length.toLocaleString()} ${length === 1 ? 'number' : 'numbers'}`;
  return cycleStart === 0
    ? `${name} is part of ${loop}.`
    : `${name} reaches ${loop} after ${cycleStart.toLocaleString()} ${cycleStart === 1 ? 'step' : 'steps'}.`;
}

export function RuleLab() {
  const rule = useCollatzStore((s) => s.rule);
  const setRule = useCollatzStore((s) => s.setRule);
  const [limit, setLimit] = useState<ScanLimit>('10000');
  const [startText, setStartText] = useState(DEFAULT_START);

  const state = useRuleScan(rule, Number(limit));
  const scan = state.status === 'done' ? state.scan : state.status === 'scanning' ? state.previous : null;
  const start = parseStart(startText);
  const path = useMemo(() => (start === null ? null : followRule(start, rule)), [start, rule]);
  const summary = start !== null && path ? describePath(start, path) : '';
  const peak = path ? path.values.reduce((best, v, i, all) => (Math.abs(v) > Math.abs(all[best] as number) ? i : best), 0) : 0;

  const status =
    state.status === 'scanning'
      ? 'Trying every number…'
      : state.status === 'failed'
        ? 'The scan stopped with an error. Change the rule to try again.'
        : `${formatRule(rule)}: ${state.scan.cycles.length} ${state.scan.cycles.length === 1 ? 'loop' : 'loops'} found from ${state.scan.scanned.toLocaleString()} starting numbers.`;

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-theme-bg theme-scrollbar lg:flex-row lg:overflow-hidden">
      <aside aria-label="Rule" className="flex-shrink-0 p-4 lg:w-72 lg:overflow-y-auto lg:border-r lg:border-theme-border">
        <Panel title="Rule" contentClassName="space-y-4">
          <p className="text-sm text-theme-text">
            Even: halve it.
            <br />
            Odd: work out <span className="font-semibold whitespace-nowrap">{formatRule(rule)}</span>.
          </p>
          <RuleControls rule={rule} onRuleChange={setRule} limit={limit} onLimitChange={setLimit} />
        </Panel>
      </aside>

      <div className="grid flex-1 content-start items-start gap-4 px-4 pb-4 lg:overflow-y-auto lg:p-4 xl:grid-cols-2">
        <section aria-label="Where the numbers end up" className="theme-panel min-w-0 rounded-lg p-4 space-y-3">
          <h2 className="font-medium text-theme-text">Where the numbers end up</h2>
          <p role="status" className="text-sm text-theme-muted">{status}</p>
          {scan && (
            <div className={state.status === 'scanning' ? 'opacity-50' : ''}>
              <LoopTable scan={scan} start={start} disabled={state.status === 'scanning'} onPick={(n) => setStartText(String(n))} />
            </div>
          )}
        </section>

        <section aria-label="One path" className="theme-panel min-w-0 rounded-lg p-4 space-y-3">
          <h2 className="font-medium text-theme-text">One path</h2>
          <div className="w-48">
            <Input
              label="Starting number"
              type="number"
              step={1}
              value={startText}
              onChange={(e) => setStartText(e.target.value)}
              error={start === null ? `Use a whole number up to ${Number.MAX_SAFE_INTEGER.toLocaleString()}` : undefined}
            />
          </div>
          {path && (
            <>
              <p className="text-sm text-theme-text" aria-live="polite">{summary}</p>
              <PathPlot path={path} description={`Line chart. ${summary}`} />
              <details>
                <summary className="cursor-pointer text-sm text-theme-muted">List the values</summary>
                <div className="pt-2">
                  <SequenceChain
                    heading={
                      path.values.length > LISTED_VALUES
                        ? `First ${LISTED_VALUES} of ${path.values.length.toLocaleString()} values`
                        : `${path.values.length.toLocaleString()} values`
                    }
                    values={path.values.slice(0, LISTED_VALUES)}
                    peakIndex={peak}
                  />
                </div>
              </details>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
