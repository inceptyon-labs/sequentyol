/**
 * A small version of the Collatz coral as SVG lines, for the worked example.
 * The full drawing is made by the Collatz app.
 */

const RADIANS = Math.PI / 180;

export const EVEN_TURN = 8.5;
export const ODD_TURN = 16;

interface Point {
  readonly x: number;
  readonly y: number;
  /** Direction of the step that leads here, in radians */
  readonly heading: number;
}

export interface CoralDrawing {
  readonly path: string;
  readonly viewBox: string;
}

const nextValue = (n: number) => (n % 2 === 0 ? n / 2 : 3 * n + 1);

/** Draws the paths of `starts` back from 1. Paths that meet share the rest of the way. */
export function drawCoral(starts: readonly number[]): CoralDrawing {
  const points = new Map<number, Point>([[1, { x: 0, y: 0, heading: 0 }]]);
  const lines: Point[][] = [];

  for (const start of starts) {
    const fresh: number[] = [];
    let value = start;
    while (!points.has(value)) {
      fresh.push(value);
      value = nextValue(value);
    }
    let from = points.get(value) as Point;
    const line = [from];
    for (const added of fresh.reverse()) {
      const heading = from.heading + (added % 2 === 0 ? -EVEN_TURN : ODD_TURN) * RADIANS;
      from = { x: from.x + Math.cos(heading), y: from.y + Math.sin(heading), heading };
      points.set(added, from);
      line.push(from);
    }
    if (line.length > 1) lines.push(line);
  }

  // Turned so that the drawing grows to the right.
  const all = [...points.values()];
  const turn = -Math.atan2(all.reduce((sum, p) => sum + p.y, 0), all.reduce((sum, p) => sum + p.x, 0));
  const place = ({ x, y }: Point) =>
    [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)] as const;

  const placed = all.map(place);
  const xs = placed.map(([x]) => x);
  const ys = placed.map(([, y]) => y);
  const left = Math.min(...xs) - 1;
  const top = Math.min(...ys) - 1;
  const size = [Math.max(...xs) + 1 - left, Math.max(...ys) + 1 - top];

  return {
    path: lines
      .map((line) => line.map((p, i) => `${i ? 'L' : 'M'}${place(p).map((v) => v.toFixed(1)).join(' ')}`).join(''))
      .join(''),
    viewBox: [left, top, ...size].map((v) => v.toFixed(1)).join(' '),
  };
}
