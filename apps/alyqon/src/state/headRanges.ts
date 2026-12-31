/**
 * Compact storage for start values: consecutive runs become [first, last]
 * pairs, so a 50,000-number range takes a few bytes instead of megabytes.
 */

export type HeadRange = number | readonly [number, number];

/** Guards against a corrupt blob asking for an endless rebuild. */
const MAX_RESTORED_HEADS = 250_000;

export function encodeHeads(heads: readonly number[]): HeadRange[] {
  const sorted = [...new Set(heads)].sort((a, b) => a - b);
  const ranges: HeadRange[] = [];
  let i = 0;
  while (i < sorted.length) {
    const first = sorted[i] as number;
    let last = first;
    while (sorted[i + 1] === last + 1) {
      last++;
      i++;
    }
    ranges.push(first === last ? first : [first, last]);
    i++;
  }
  return ranges;
}

export function decodeHeads(value: unknown, maxValue: number): number[] {
  if (!Array.isArray(value)) return [];
  const heads: number[] = [];
  for (const entry of value) {
    const [first, last] = Array.isArray(entry) ? entry : [entry, entry];
    if (!Number.isSafeInteger(first) || !Number.isSafeInteger(last)) continue;
    if (first < 0 || last < first || last > maxValue) continue;
    for (let n = first; n <= last && heads.length < MAX_RESTORED_HEADS; n++) heads.push(n);
  }
  return heads;
}
