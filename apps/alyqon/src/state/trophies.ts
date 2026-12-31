/**
 * The book of perfect, amicable and sociable numbers found so far.
 */

import { aliquotSum, MAX_CYCLE_SEARCH } from '@sequentyol/math';

export const TROPHIES_KEY = 'alyqon:trophies:v1';
/** Each scan unlocks the next. */
export const SCAN_LIMITS: readonly number[] = [1_000, 10_000, 100_000, 1_000_000, MAX_CYCLE_SEARCH];

export type TrophyKind = 'perfect' | 'amicable' | 'sociable';

/** Members of a loop in order, smallest first; that first number identifies it. */
export type Loop = readonly number[];

export interface TrophyBook {
  /** Highest finished scan, or 0 */
  readonly scannedLimit: number;
  readonly loops: readonly Loop[];
}

export const EMPTY_BOOK: TrophyBook = { scannedLimit: 0, loops: [] };

export function kindOf(loop: Loop): TrophyKind {
  if (loop.length === 1) return 'perfect';
  return loop.length === 2 ? 'amicable' : 'sociable';
}

function isLoop(value: unknown): value is number[] {
  if (!Array.isArray(value) || value.length === 0 || new Set(value).size !== value.length) return false;
  if (!value.every((n) => Number.isSafeInteger(n) && n >= value[0] && n > 1 && n <= MAX_CYCLE_SEARCH)) return false;
  return value.every((n, i) => aliquotSum(n) === value[(i + 1) % value.length]);
}

/** Adds newly found loops; `added` holds the first number of each new one. */
export function mergeLoops(current: readonly Loop[], found: readonly Loop[]): { loops: Loop[]; added: number[] } {
  const byFirst = new Map(current.map((loop) => [loop[0] ?? 0, loop]));
  const added: number[] = [];
  found.forEach((loop) => {
    const [first] = loop;
    if (first === undefined || byFirst.has(first)) return;
    byFirst.set(first, loop);
    added.push(first);
  });
  return { loops: [...byFirst.values()].sort((a, b) => (a[0] ?? 0) - (b[0] ?? 0)), added };
}

/** Reads a saved book, dropping anything that is not a real loop. */
export function parseBook(json: string): TrophyBook {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return EMPTY_BOOK;
  }
  if (typeof data !== 'object' || data === null) return EMPTY_BOOK;
  const { version, scannedLimit, loops } = data as Record<string, unknown>;
  if (version !== 1) return EMPTY_BOOK;
  return {
    scannedLimit: SCAN_LIMITS.find((limit) => limit === scannedLimit) ?? 0,
    loops: mergeLoops([], Array.isArray(loops) ? loops.filter(isLoop) : []).loops,
  };
}

export function loadBook(): TrophyBook {
  try {
    return parseBook(localStorage.getItem(TROPHIES_KEY) ?? '');
  } catch {
    return EMPTY_BOOK;
  }
}

export function saveBook(book: TrophyBook): void {
  try {
    localStorage.setItem(TROPHIES_KEY, JSON.stringify({ version: 1, ...book }));
  } catch {
    // Storage unavailable: the book stays in memory.
  }
}
