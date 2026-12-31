/**
 * Change the rule for odd numbers and see which loops turn up.
 */

import { useState } from 'react';
import * as m from 'motion/react-m';
import { SegmentedControl } from '@sequentyol/ui';
import { formatNumber, plural } from '../lib/format';
import { RESULTS, RULES, type Loop, type RuleKey } from './rules';

const OPTIONS = RULES.map((value) => ({ value, label: RESULTS[value].label }));
const SIZE = 260;
const RADIUS = 92;

function LoopRing({ loop }: { loop: Loop }) {
  const { members } = loop;
  const crowded = members.length > 10;
  const at = (i: number, radius: number) => {
    const angle = (i / members.length) * 2 * Math.PI - Math.PI / 2;
    return [SIZE / 2 + radius * Math.cos(angle), SIZE / 2 + radius * Math.sin(angle)] as const;
  };
  return (
    <m.figure layout initial={false} className="w-full max-w-[17rem]">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`Loop: ${members.join(', ')}, then ${members[0]} again`} className="w-full">
        <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" strokeWidth={2} className="stroke-theme-collatz" />
        {members.map((value, i) => {
          const [x, y] = at(i, RADIUS);
          const [labelX, labelY] = at(i, RADIUS + 22);
          return (
            <g key={value}>
              <circle cx={x} cy={y} r={crowded ? 4 : 6} strokeWidth={2} className="fill-theme-collatz stroke-theme-bg" />
              <text x={labelX} y={labelY + 5} textAnchor="middle" className={`fill-theme-text font-semibold tabular-nums ${crowded ? 'text-[11px]' : 'text-[15px]'}`}>
                {value}
              </text>
            </g>
          );
        })}
        <text x={SIZE / 2} y={SIZE / 2 + 2} textAnchor="middle" className="fill-theme-text text-[26px] font-semibold tabular-nums">
          {formatNumber(loop.starts)}
        </text>
        <text x={SIZE / 2} y={SIZE / 2 + 22} textAnchor="middle" className="fill-theme-muted text-[13px]">
          numbers end here
        </text>
      </svg>
      <figcaption className="text-center text-sm theme-muted">Loop of {plural(members.length, 'number')}</figcaption>
    </m.figure>
  );
}

export function RuleStory() {
  const [rule, setRule] = useState<RuleKey>('3,-1');
  const { summary, loops } = RESULTS[rule];

  return (
    <section aria-labelledby="rule-title" className="page py-16 md:py-24">
      <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:items-center">
        <div>
          <h2 id="rule-title" className="title-2">
            Change the rule and the ending changes
          </h2>
          <p className="mt-3 theme-muted sm:text-lg">Even numbers are still halved. Pick what happens to the odd ones.</p>
          <SegmentedControl label="Rule for odd numbers" options={OPTIONS} value={rule} onChange={setRule} className="mt-5 max-w-sm" />
          <p aria-live="polite" className="mt-5 min-h-24 theme-heading sm:text-lg">
            {summary}
          </p>
          <a href={`https://collatz.sequentyol.com/?rule=${rule}`} className="font-medium theme-link">
            Try your own rule in Collatz
          </a>
        </div>
        <div className="flex min-h-[19rem] flex-wrap items-center justify-center gap-6 sm:flex-nowrap">
          {loops.map((loop) => (
            <LoopRing key={loop.members.length} loop={loop} />
          ))}
        </div>
      </div>
    </section>
  );
}
