import { describe, expect, it } from 'vitest';
import { withPrintDensity } from './pngDensity';

const text = (s: string) => Array.from(s, (c) => c.charCodeAt(0));
/** The checksum is not read, so it stays zero. */
const chunk = (type: string, data: number[]) => [0, 0, 0, data.length, ...text(type), ...data, 0, 0, 0, 0];

const START = [...Array<number>(8).fill(0), ...chunk('IHDR', Array<number>(13).fill(0))];
const PIXELS = [...chunk('IDAT', [1, 2, 3]), ...chunk('IEND', [])];
/** 11,811 pixels per metre both ways, with its real checksum */
const A3_AT_300_DPI = [0, 0, 0, 9, ...text('pHYs'), 0, 0, 0x2e, 0x23, 0, 0, 0x2e, 0x23, 1, 0x78, 0xa5, 0x3f, 0x76];

describe('withPrintDensity', () => {
  it('adds the density after the header, or replaces the one that is there', async () => {
    const expected = [...START, ...A3_AT_300_DPI, ...PIXELS];
    const screen = chunk('pHYs', [0, 0, 0x0e, 0xc4, 0, 0, 0x0e, 0xc4, 1]);
    for (const png of [[...START, ...PIXELS], [...START, ...screen, ...PIXELS]]) {
      const out = await withPrintDensity(new Blob([Uint8Array.from(png)]), 11_811);
      expect([...new Uint8Array(await out.arrayBuffer())]).toEqual(expected);
    }
  });
});
