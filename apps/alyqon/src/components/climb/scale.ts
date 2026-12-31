/**
 * Round axis limits, so the axes hold still while terms stream in.
 */

export interface Axis {
  readonly max: number;
  readonly ticks: readonly number[];
}

export function niceAxis(highest: number, minimum: number, maxTicks: number): Axis {
  const top = Math.max(highest, minimum);
  const magnitude = 10 ** Math.floor(Math.log10(top / maxTicks));
  const step = Math.max(1, ([1, 2, 5, 10].find((m) => m * magnitude * maxTicks >= top) ?? 10) * magnitude);
  const half = step > 1 ? step / 2 : step;
  const max = Math.ceil(top / half) * half;
  const ticks: number[] = [];
  for (let tick = 0; tick <= max; tick += step) ticks.push(tick);
  return { max, ticks };
}
