/**
 * Text for rules, loops and shares
 */

import type { CollatzRule } from '../../core';

export function formatNumber(n: number): string {
  return n.toLocaleString().replace('-', '−');
}

export function formatRule({ multiplier, offset }: CollatzRule): string {
  return `${multiplier === 1 ? '' : multiplier}n ${offset < 0 ? '−' : '+'} ${Math.abs(offset)}`;
}

export function formatShare(count: number, total: number): string {
  const percent = (count / total) * 100;
  if (count > 0 && percent < 0.1) return 'under 0.1%';
  if (count < total && percent > 99.9) return 'over 99.9%';
  return `${Number(percent.toFixed(1))}%`;
}

const LONGEST_SHOWN = 7;

/** The loop in order, back to its first member; long loops keep their start and end. */
export function formatLoop(members: readonly number[]): string {
  const first = members[0] ?? 0;
  const shown =
    members.length > LONGEST_SHOWN
      ? [...members.slice(0, 4).map(formatNumber), '…', ...members.slice(-1).map(formatNumber)]
      : members.map(formatNumber);
  return [...shown, formatNumber(first)].join(' → ');
}
