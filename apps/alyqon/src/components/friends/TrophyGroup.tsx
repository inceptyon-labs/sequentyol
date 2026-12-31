/**
 * One kind of loop and every one found so far.
 */

import * as m from 'motion/react-m';
import { useMotionReady } from '@sequentyol/ui';
import { useStore } from '../../state/store';
import type { Loop, TrophyKind } from '../../state/trophies';

const KINDS: Readonly<Record<TrophyKind, { title: string; about: string; mark: string }>> = {
  perfect: {
    title: 'Perfect numbers',
    about: 'The proper divisors add up to the number itself.',
    mark: 'bg-theme-perfect',
  },
  amicable: {
    title: 'Amicable pairs',
    about: 'The proper divisors of each number add up to the other one.',
    mark: 'bg-theme-amicable',
  },
  sociable: {
    title: 'Sociable loops',
    about: 'More than two numbers. Each one leads to the next, and the last leads back to the first.',
    mark: 'bg-theme-sociable',
  },
};

function loopText(loop: Loop): string {
  const [first = 0, second] = loop;
  if (loop.length > 2) return `${first.toLocaleString()} (loop of ${loop.length})`;
  return second === undefined ? first.toLocaleString() : `${first.toLocaleString()} and ${second.toLocaleString()}`;
}

interface TrophyGroupProps {
  kind: TrophyKind;
  loops: readonly Loop[];
  added: ReadonlySet<number>;
}

export function TrophyGroup({ kind, loops, added }: TrophyGroupProps) {
  const openNumber = useStore((s) => s.openNumber);
  const ready = useMotionReady();
  const { title, about, mark } = KINDS[kind];

  return (
    <section>
      <h3 className="text-lg font-semibold theme-heading flex items-center gap-2">
        <span className={`h-3 w-3 rounded-full ${mark}`} aria-hidden="true" />
        {title}
        <span className="theme-muted font-normal">{loops.length}</span>
      </h3>
      <p className="text-sm theme-muted">{about}</p>
      {loops.length === 0 ? (
        <p className="mt-3 text-sm font-medium">None found yet.</p>
      ) : (
        <ul className="flex flex-wrap gap-1.5 mt-3">
          {loops.map((loop) => {
            const [first = 0] = loop;
            const isNew = added.has(first);
            return (
              <m.li key={first} initial={ready && isNew ? { opacity: 0, scale: 0.85 } : false} animate={{ opacity: 1, scale: 1 }}>
                <button
                  type="button"
                  onClick={() => void openNumber(first)}
                  title={`Show in the graph: ${loop.map((n) => n.toLocaleString()).join(' → ')}`}
                  className={`theme-chip-toggle rounded-md px-2.5 py-1.5 text-sm tabular-nums ${isNew ? '!border-theme-primary' : ''}`}
                >
                  {loopText(loop)}
                  {isNew && <span className="ml-2 text-xs font-semibold theme-primary">New</span>}
                </button>
              </m.li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
