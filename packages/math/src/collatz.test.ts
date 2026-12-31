import { describe, expect, it } from 'vitest';
import { computeCollatzSequence, PEAK_RECORDS, TOTAL_STOPPING_TIME_RECORDS } from './index';

describe('computeCollatzSequence', () => {
  it('matches the known values for 27', () => {
    const result = computeCollatzSequence(27);
    expect(result).toMatchObject({ totalStoppingTime: 111, peak: 9232, stoppingTime: 96, terminated: true });
  });

  it('agrees with the record tables', () => {
    for (const { n, stoppingTime } of TOTAL_STOPPING_TIME_RECORDS) {
      expect(computeCollatzSequence(n).totalStoppingTime).toBe(stoppingTime);
    }
    for (const { n, peak } of PEAK_RECORDS) expect(computeCollatzSequence(n).peak).toBe(peak);
  });
});
