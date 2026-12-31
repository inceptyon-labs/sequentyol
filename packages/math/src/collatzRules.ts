/**
 * Generalised Collatz rules: halve even numbers, map odd n to a·n + b.
 */

export interface CollatzRule {
  /** Odd multiplier, 1 or more */
  readonly multiplier: number;
  /** Odd offset, positive or negative */
  readonly offset: number;
}

export const CLASSIC_RULE: CollatzRule = { multiplier: 3, offset: 1 };

export const MAX_RULE_SCAN = 100_000;
const MAX_STEPS = 10_000;

export type RuleOutcome = 'cycle' | 'escaped' | 'unresolved';

export interface RulePath {
  readonly values: readonly number[];
  readonly outcome: RuleOutcome;
  /** Index in `values` where the loop begins, when outcome is 'cycle' */
  readonly cycleStart: number | null;
}

export interface RuleCycle {
  /** Members in order, starting from the one closest to zero */
  readonly members: readonly number[];
  /** How many scanned starting numbers end in this loop */
  readonly basin: number;
}

export interface RuleScan {
  readonly scanned: number;
  readonly cycles: readonly RuleCycle[];
  /** Starts that passed the exact-integer limit; they may still come back down. */
  readonly escaped: number;
  readonly firstEscaped: number | null;
  /** Starts that neither looped nor escaped within the step limit */
  readonly unresolved: number;
}

export function isValidRule({ multiplier, offset }: CollatzRule): boolean {
  const odd = (n: number) => Number.isSafeInteger(n) && n % 2 !== 0;
  return odd(multiplier) && multiplier >= 1 && multiplier <= 99 && odd(offset) && Math.abs(offset) <= 999;
}

/** One step, or NaN when the exact result needs more than a safe integer. */
export function applyRule(n: number, { multiplier, offset }: CollatzRule): number {
  if (n % 2 === 0) return n / 2;
  const product = multiplier * n;
  // An unsafe product is already rounded, but the offset can still bring the exact result back in range.
  const next = Number.isSafeInteger(product) ? product + offset : Number(BigInt(multiplier) * BigInt(n) + BigInt(offset));
  return Number.isSafeInteger(next) ? next : NaN;
}

/** Follows one starting number until it loops, leaves exact range, or hits the step limit. */
export function followRule(start: number, rule: CollatzRule): RulePath {
  if (!isValidRule(rule)) throw new RangeError('multiplier and offset must be odd and in range');
  if (!Number.isSafeInteger(start)) throw new RangeError('start must be a safe integer');
  const values = [start];
  const seen = new Map([[start, 0]]);
  for (let current = start; values.length <= MAX_STEPS; ) {
    current = applyRule(current, rule);
    if (!Number.isSafeInteger(current)) return { values, outcome: 'escaped', cycleStart: null };
    const cycleStart = seen.get(current);
    if (cycleStart !== undefined) return { values, outcome: 'cycle', cycleStart };
    seen.set(current, values.length);
    values.push(current);
  }
  return { values, outcome: 'unresolved', cycleStart: null };
}

/** Runs every start from 1 to `limit` and groups them by where they end. */
export function scanRule(rule: CollatzRule, limit: number): RuleScan {
  if (!isValidRule(rule)) throw new RangeError('multiplier and offset must be odd and in range');
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_RULE_SCAN) {
    throw new RangeError(`limit must be a whole number from 1 to ${MAX_RULE_SCAN}`);
  }

  const ESCAPED = -1;
  const UNRESOLVED = -2;
  /** Cycle index or failure code for every value already settled */
  const settled = new Map<number, number>();
  const cycles: { members: number[]; basin: number }[] = [];
  const cycleIndex = new Map<number, number>();
  let escaped = 0;
  let unresolved = 0;
  let firstEscaped: number | null = null;

  for (let start = 1; start <= limit; start++) {
    const path = new Set<number>();
    let current = start;
    let result = settled.get(current);
    while (result === undefined) {
      if (path.has(current)) {
        // A loop outside the remembered range is met again by later starts.
        const members = cycleFrom(current, rule);
        const first = members[0] as number;
        result = cycleIndex.get(first) ?? cycles.length;
        if (result === cycles.length) {
          cycles.push({ members, basin: 0 });
          cycleIndex.set(first, result);
        }
      } else if (path.size > MAX_STEPS) {
        result = UNRESOLVED;
      } else {
        path.add(current);
        current = applyRule(current, rule);
        result = Number.isSafeInteger(current) ? settled.get(current) : ESCAPED;
      }
    }
    // Later starts can only run into small values often enough to be worth keeping.
    for (const value of path) if (Math.abs(value) <= limit * 4) settled.set(value, result);

    if (result === ESCAPED) {
      escaped++;
      firstEscaped ??= start;
    } else if (result === UNRESOLVED) {
      unresolved++;
    } else {
      const cycle = cycles[result];
      if (cycle) cycle.basin++;
    }
  }

  return {
    scanned: limit,
    cycles: cycles.sort((a, b) => Math.abs(a.members[0] ?? 0) - Math.abs(b.members[0] ?? 0)),
    escaped,
    firstEscaped,
    unresolved,
  };
}

function cycleFrom(member: number, rule: CollatzRule): number[] {
  const members = [member];
  for (let n = applyRule(member, rule); n !== member; n = applyRule(n, rule)) members.push(n);
  let smallest = 0;
  members.forEach((n, i) => {
    if (Math.abs(n) < Math.abs(members[smallest] as number)) smallest = i;
  });
  return [...members.slice(smallest), ...members.slice(0, smallest)];
}
