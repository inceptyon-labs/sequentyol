/**
 * Splits the graph into groups that are not connected to each other. Every
 * number has one successor, so each group is a loop, or a single number, with
 * branches leading into it.
 */

export interface Branch {
  readonly id: number;
  readonly children: Branch[];
  /** Branch ends below this number, itself included when nothing leads into it */
  leaves: number;
}

/** The middle of a group: a loop in order, or one number. */
export type Group = Branch[];

export function buildGroups(ids: readonly number[], edges: readonly (readonly [number, number])[]): Group[] {
  const known = new Set(ids);
  const successor = new Map<number, number>();
  for (const [source, target] of edges) {
    if (source !== target && known.has(source) && known.has(target) && !successor.has(source)) successor.set(source, target);
  }

  const middles = findMiddles(ids, successor);
  const inMiddle = new Set(middles.flat());
  const before = new Map<number, number[]>();
  for (const id of [...ids].sort((a, b) => a - b)) {
    const next = successor.get(id);
    if (next === undefined || inMiddle.has(id)) continue;
    const siblings = before.get(next);
    if (siblings) siblings.push(id);
    else before.set(next, [id]);
  }

  return middles.map((middle) => {
    if (middle.length === 1 && middle[0] !== undefined) moveToHub(middle, middle[0], before);
    return middle.map((id) => growBranch(id, before));
  });
}

/** Loops, and numbers without a successor. */
function findMiddles(ids: readonly number[], successor: ReadonlyMap<number, number>): number[][] {
  const middles: number[][] = [];
  const visitedBy = new Map<number, number>();
  for (const id of ids) {
    let current = id;
    while (!visitedBy.has(current)) {
      visitedBy.set(current, id);
      const next = successor.get(current);
      if (next === undefined) {
        middles.push([current]);
        break;
      }
      current = next;
      if (visitedBy.get(current) !== id) continue;
      const loop = [current];
      for (let n = successor.get(current); n !== undefined && n !== current; n = successor.get(n)) loop.push(n);
      middles.push(loop);
    }
  }
  return middles;
}

/**
 * Where a single line leads out of a number that many others lead into (every
 * prime goes to 1, then 0), that number is the better middle.
 */
function moveToHub(middle: number[], end: number, before: Map<number, number[]>): void {
  const line = [end];
  let hub = end;
  for (let next = before.get(end); next?.length === 1 && next[0] !== undefined; next = before.get(hub)) {
    hub = next[0];
    line.push(hub);
  }
  if ((before.get(hub)?.length ?? 0) < 3) return;
  for (let i = 0; i < line.length; i++) {
    const id = line[i];
    const outer = line[i - 1];
    if (id === undefined) continue;
    const rest = id === hub ? (before.get(id) ?? []) : [];
    before.set(id, outer === undefined ? rest : [outer, ...rest]);
  }
  middle[0] = hub;
}

function growBranch(id: number, before: ReadonlyMap<number, number[]>): Branch {
  const root: Branch = { id, children: [], leaves: 1 };
  const order = [root];
  for (const branch of order) {
    for (const child of before.get(branch.id) ?? []) {
      const next: Branch = { id: child, children: [], leaves: 1 };
      branch.children.push(next);
      order.push(next);
    }
  }
  for (const branch of order.reverse()) {
    if (branch.children.length > 0) branch.leaves = branch.children.reduce((sum, child) => sum + child.leaves, 0);
  }
  return root;
}
