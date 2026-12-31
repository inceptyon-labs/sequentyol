/**
 * Rule lab controls: presets, multiplier, offset, how far to scan and which path to draw
 */

import { useEffect, useId, useState } from 'react';
import { Input } from '@sequentyol/ui';
import { isValidRule, type CollatzRule } from '../../core';
import { SegmentedControl } from '../settings/SegmentedControl';
import { formatRule } from './format';

const PRESETS: readonly CollatzRule[] = [
  { multiplier: 3, offset: 1 },
  { multiplier: 3, offset: -1 },
  { multiplier: 5, offset: 1 },
  { multiplier: 7, offset: 1 },
];

export const SCAN_LIMITS = ['1000', '10000', '100000'] as const;
export type ScanLimit = (typeof SCAN_LIMITS)[number];

interface RuleControlsProps {
  readonly rule: CollatzRule;
  readonly onRuleChange: (rule: CollatzRule) => void;
  readonly limit: ScanLimit;
  readonly onLimitChange: (limit: ScanLimit) => void;
}

/** Number('') is 0, which is even, so an empty box counts as invalid too. */
const toRule = (multiplier: string, offset: string): CollatzRule => ({
  multiplier: Number(multiplier),
  offset: Number(offset),
});

export function RuleControls({ rule, onRuleChange, limit, onLimitChange }: RuleControlsProps) {
  const [multiplier, setMultiplier] = useState(String(rule.multiplier));
  const [offset, setOffset] = useState(String(rule.offset));
  const presetsId = useId();

  useEffect(() => {
    setMultiplier(String(rule.multiplier));
    setOffset(String(rule.offset));
  }, [rule]);

  const change = (nextMultiplier: string, nextOffset: string) => {
    setMultiplier(nextMultiplier);
    setOffset(nextOffset);
    const next = toRule(nextMultiplier, nextOffset);
    if (isValidRule(next)) onRuleChange(next);
  };
  const multiplierOk = isValidRule(toRule(multiplier, '1'));
  const offsetOk = isValidRule(toRule('1', offset));

  return (
    <>
      <div className="space-y-2">
        <span id={presetsId} className="block text-sm font-medium theme-muted">
          Rule for odd numbers
        </span>
        <div role="group" aria-labelledby={presetsId} className="grid grid-cols-4 gap-1 lg:grid-cols-2">
          {PRESETS.map((preset) => (
            <button
              key={formatRule(preset)}
              type="button"
              aria-pressed={preset.multiplier === rule.multiplier && preset.offset === rule.offset}
              onClick={() => onRuleChange(preset)}
              className="theme-chip-toggle rounded px-2 py-1.5 text-sm transition-colors"
            >
              {formatRule(preset)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 items-start gap-2">
        <Input
          label="Multiply by"
          type="number"
          min={1}
          max={99}
          step={2}
          value={multiplier}
          onChange={(e) => change(e.target.value, offset)}
          error={multiplierOk ? undefined : 'Use an odd number from 1 to 99'}
        />
        <Input
          label="Then add"
          type="number"
          min={-999}
          max={999}
          step={2}
          value={offset}
          onChange={(e) => change(multiplier, e.target.value)}
          error={offsetOk ? undefined : 'Use an odd number from −999 to 999'}
        />
      </div>

      <div className="space-y-2">
        <span className="block text-sm font-medium theme-muted">Try every number from 1 to</span>
        <SegmentedControl
          label="Try every number from 1 to"
          value={limit}
          onChange={onLimitChange}
          options={SCAN_LIMITS.map((value) => ({ value, label: Number(value).toLocaleString() }))}
        />
      </div>
    </>
  );
}
