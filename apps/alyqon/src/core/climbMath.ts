/**
 * Pure helpers for the climb: sizes, driver stretches and how a sequence ends.
 */

import type { Driver, Factor } from '@sequentyol/math';

export interface ClimbTerm {
  readonly value: bigint;
  readonly factors: readonly Factor[];
  readonly next: bigint;
  readonly driver: Driver | null;
  /** log10 of the value */
  readonly height: number;
  /** Has a prime factor too large for the primality test to be exact */
  readonly probable: boolean;
}

export interface DriverStretch extends Driver {
  /** First and last step whose factors contain the driver */
  readonly from: number;
  readonly to: number;
}

/** Below this the primality test in @sequentyol/math is exact. */
export const PROVEN_PRIME_LIMIT = 3_317_044_064_679_887_385_961_981n;

/** The five smallest starts with unknown endings (the "Lehmer five"). */
export const UNSOLVED_STARTS: readonly number[] = [276, 552, 564, 660, 966];

export function isUnsolved(start: bigint): boolean {
  return UNSOLVED_STARTS.some((n) => BigInt(n) === start);
}

/** Number() overflows to Infinity past 10^308, so only the leading digits are converted. */
export function log10Big(value: bigint): number {
  if (value < 1n) return 0;
  const digits = value.toString();
  const lead = digits.slice(0, 15);
  return Math.log10(Number(lead)) + (digits.length - lead.length);
}

export function digitCount(value: bigint): number {
  return value.toString().length;
}

/** Runs of consecutive steps that share a driver. */
export function driverStretches(terms: readonly Pick<ClimbTerm, 'driver'>[]): DriverStretch[] {
  const stretches: DriverStretch[] = [];
  terms.forEach(({ driver }, step) => {
    if (!driver) return;
    const last = stretches[stretches.length - 1];
    if (last && last.to === step - 1 && last.label === driver.label && last.effect === driver.effect) {
      stretches[stretches.length - 1] = { ...last, to: step };
    } else {
      stretches.push({ ...driver, from: step, to: step });
    }
  });
  return stretches;
}

/** The repeating part, when the last term leads back to an earlier one. */
export function findLoop(terms: readonly Pick<ClimbTerm, 'value' | 'next'>[]): bigint[] | null {
  const last = terms[terms.length - 1];
  if (!last) return null;
  const from = terms.findIndex((term) => term.value === last.next);
  return from === -1 ? null : terms.slice(from).map((term) => term.value);
}
