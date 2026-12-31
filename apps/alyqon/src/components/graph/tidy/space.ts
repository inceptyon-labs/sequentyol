/**
 * Keeps track of what is already drawn where, so a new number or line can be
 * tested against its neighbours only.
 */

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Room a number takes up around its centre, label included. */
export interface Size {
  readonly radius: number;
  readonly halfWidth: number;
  /** From the centre to the bottom of the label */
  readonly below: number;
}

interface PlacedNode extends Point, Size {
  readonly id: number;
}

interface PlacedLine {
  readonly from: PlacedNode;
  readonly to: PlacedNode;
}

interface Cell {
  readonly nodes: PlacedNode[];
  readonly lines: PlacedLine[];
}

const CELL = 80;
const GAP = 8;

export class Space {
  private readonly cells = new Map<string, Cell>();
  private readonly undo: (() => void)[] = [];

  /** Adds a number and the line to its parent, or returns null when something is in the way. */
  add(id: number, at: Point, size: Size, parent: PlacedNode | null): PlacedNode | null {
    const node: PlacedNode = { id, x: at.x, y: at.y, ...size };
    const nodeCells = this.cellsOf(node.x - size.halfWidth, node.y - size.radius, node.x + size.halfWidth, node.y + size.below);
    for (const { nodes, lines } of nodeCells) {
      if (nodes.some((other) => overlaps(node, other))) return null;
      if (lines.some((line) => line.from !== parent && touches(line, node))) return null;
    }
    const line = parent && { from: parent, to: node };
    const lineCells = line ? this.cellsAlong(line) : [];
    if (line) {
      for (const { nodes, lines } of lineCells) {
        if (nodes.some((other) => other !== parent && touches(line, other))) return null;
        if (lines.some((other) => crosses(line, other))) return null;
      }
      for (const cell of lineCells) cell.lines.push(line);
    }
    for (const cell of nodeCells) cell.nodes.push(node);
    this.undo.push(() => {
      for (const cell of nodeCells) cell.nodes.pop();
      for (const cell of lineCells) cell.lines.pop();
    });
    return node;
  }

  mark(): number {
    return this.undo.length;
  }

  rollback(mark: number): void {
    while (this.undo.length > mark) this.undo.pop()?.();
  }

  private cellAt(column: number, row: number): Cell {
    const key = `${column},${row}`;
    let cell = this.cells.get(key);
    if (!cell) {
      cell = { nodes: [], lines: [] };
      this.cells.set(key, cell);
    }
    return cell;
  }

  private cellsOf(left: number, top: number, right: number, bottom: number): Cell[] {
    const found: Cell[] = [];
    for (let column = Math.floor((left - GAP) / CELL); column <= Math.floor((right + GAP) / CELL); column++) {
      for (let row = Math.floor((top - GAP) / CELL); row <= Math.floor((bottom + GAP) / CELL); row++) {
        found.push(this.cellAt(column, row));
      }
    }
    return found;
  }

  private cellsAlong({ from, to }: PlacedLine): Cell[] {
    const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / (CELL / 2));
    const found = new Set<Cell>();
    for (let i = 0; i <= steps; i++) {
      const t = steps === 0 ? 0 : i / steps;
      found.add(this.cellAt(Math.floor((from.x + (to.x - from.x) * t) / CELL), Math.floor((from.y + (to.y - from.y) * t) / CELL)));
    }
    return [...found];
  }
}

function overlaps(a: PlacedNode, b: PlacedNode): boolean {
  return (
    Math.abs(a.x - b.x) < a.halfWidth + b.halfWidth + GAP &&
    a.y - a.radius < b.y + b.below + GAP &&
    b.y - b.radius < a.y + a.below + GAP
  );
}

function touches({ from, to }: PlacedLine, node: PlacedNode): boolean {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = dx * dx + dy * dy;
  const t = length === 0 ? 0 : Math.max(0, Math.min(1, ((node.x - from.x) * dx + (node.y - from.y) * dy) / length));
  return Math.hypot(node.x - from.x - dx * t, node.y - from.y - dy * t) < node.radius + GAP;
}

function crosses(a: PlacedLine, b: PlacedLine): boolean {
  if (a.from === b.from || a.from === b.to || a.to === b.from || a.to === b.to) return false;
  return side(a, b.from) * side(a, b.to) < 0 && side(b, a.from) * side(b, a.to) < 0;
}

function side({ from, to }: PlacedLine, point: Point): number {
  return (to.x - from.x) * (point.y - from.y) - (to.y - from.y) * (point.x - from.x);
}

export type { PlacedNode };
