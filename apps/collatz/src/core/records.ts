/**
 * Known Collatz records for stopping time and peak values
 */

export interface StoppingTimeRecord {
  n: number;
  stoppingTime: number;
}

export interface PeakRecord {
  n: number;
  peak: number;
}

// Numbers with notably long total stopping times (steps to reach 1)
export const TOTAL_STOPPING_TIME_RECORDS: StoppingTimeRecord[] = [
  { n: 27, stoppingTime: 111 },
  { n: 255, stoppingTime: 47 },
  { n: 447, stoppingTime: 97 },
  { n: 639, stoppingTime: 131 },
  { n: 703, stoppingTime: 170 },
  { n: 871, stoppingTime: 178 },
  { n: 1161, stoppingTime: 181 },
  { n: 2223, stoppingTime: 182 },
  { n: 2463, stoppingTime: 208 },
  { n: 2919, stoppingTime: 216 },
  { n: 3711, stoppingTime: 237 },
  { n: 6171, stoppingTime: 261 },
  { n: 10971, stoppingTime: 267 },
  { n: 13255, stoppingTime: 275 },
  { n: 17647, stoppingTime: 278 },
  { n: 23529, stoppingTime: 281 },
  { n: 26623, stoppingTime: 307 },
  { n: 34239, stoppingTime: 310 },
  { n: 35655, stoppingTime: 323 },
  { n: 52527, stoppingTime: 339 },
  { n: 77031, stoppingTime: 350 },
  { n: 106239, stoppingTime: 353 },
  { n: 142587, stoppingTime: 374 },
  { n: 156159, stoppingTime: 382 },
  { n: 216367, stoppingTime: 385 },
  { n: 230631, stoppingTime: 442 },
  { n: 410011, stoppingTime: 448 },
  { n: 511935, stoppingTime: 469 },
  { n: 626331, stoppingTime: 508 },
  { n: 837799, stoppingTime: 524 },
];

// Numbers with notably high peaks
export const PEAK_RECORDS: PeakRecord[] = [
  { n: 27, peak: 9232 },
  { n: 255, peak: 13120 },
  { n: 447, peak: 39364 },
  { n: 639, peak: 41524 },
  { n: 703, peak: 250504 },
  { n: 871, peak: 190996 },
  { n: 1161, peak: 190996 },
  { n: 1819, peak: 1276936 },
  { n: 4255, peak: 6810136 },
  { n: 4591, peak: 8153620 },
  { n: 9663, peak: 27114424 },
  { n: 20895, peak: 50143264 },
  { n: 26623, peak: 106358020 },
  { n: 31911, peak: 121012864 },
  { n: 60975, peak: 593279152 },
  { n: 77671, peak: 1570824736 },
  { n: 113383, peak: 2482111348 },
  { n: 138367, peak: 2798323360 },
  { n: 159487, peak: 17202377752 },
];

// Set of known record holders for quick lookup
export const STOPPING_TIME_RECORD_SET = new Set(
  TOTAL_STOPPING_TIME_RECORDS.map((r) => r.n)
);
export const PEAK_RECORD_SET = new Set(PEAK_RECORDS.map((r) => r.n));

/**
 * Check if a number is a known stopping time record holder
 */
export function isStoppingTimeRecord(n: number): boolean {
  return STOPPING_TIME_RECORD_SET.has(n);
}

/**
 * Check if a number is a known peak record holder
 */
export function isPeakRecord(n: number): boolean {
  return PEAK_RECORD_SET.has(n);
}

/**
 * Get the record info for a number if it exists
 */
export function getRecordInfo(n: number): {
  isStoppingTimeRecord: boolean;
  isPeakRecord: boolean;
  stoppingTimeRank?: number;
  peakRank?: number;
} {
  const stoppingIdx = TOTAL_STOPPING_TIME_RECORDS.findIndex((r) => r.n === n);
  const peakIdx = PEAK_RECORDS.findIndex((r) => r.n === n);

  return {
    isStoppingTimeRecord: stoppingIdx !== -1,
    isPeakRecord: peakIdx !== -1,
    stoppingTimeRank: stoppingIdx !== -1 ? stoppingIdx + 1 : undefined,
    peakRank: peakIdx !== -1 ? peakIdx + 1 : undefined,
  };
}
