/**
 * The scan limits in order. Finishing one unlocks the next.
 */

import { useFriendsStore } from '../../state/friendsStore';
import { SCAN_LIMITS } from '../../state/trophies';

const LIMIT_LABELS: Readonly<Record<number, string>> = { 1_000_000: '1 million', 10_000_000: '10 million' };

export function limitLabel(limit: number): string {
  return LIMIT_LABELS[limit] ?? limit.toLocaleString();
}

export function ScanSteps() {
  const book = useFriendsStore((s) => s.book);
  const scan = useFriendsStore((s) => s.scan);
  const scanTo = useFriendsStore((s) => s.scanTo);
  const doneCount = SCAN_LIMITS.filter((limit) => limit <= book.scannedLimit).length;

  const stateOf = (index: number, limit: number) => {
    if (scan?.limit === limit) return `${Math.floor(scan.fraction * 100)}%`;
    if (index < doneCount) return `${book.loops.filter((loop) => Math.max(...loop) <= limit).length} found`;
    return index === doneCount ? 'Scan' : 'Locked';
  };

  return (
    <ol className="grid grid-cols-5 gap-1.5 sm:gap-3" aria-label="Scan limits">
      {SCAN_LIMITS.map((limit, index) => {
        const state = stateOf(index, limit);
        const next = index === doneCount;
        return (
          <li key={limit}>
            <button
              type="button"
              onClick={() => scanTo(limit)}
              disabled={index > doneCount || scan !== null}
              aria-label={`Up to ${limitLabel(limit)}: ${state}`}
              title={index < doneCount ? 'Scan again' : index > doneCount ? 'Finish the scan before this one first' : undefined}
              className={`w-full rounded-lg px-1 py-2 text-center disabled:cursor-not-allowed ${
                next ? 'theme-button' : 'theme-button-secondary'
              } ${index > doneCount ? 'opacity-60' : ''}`}
            >
              <span className="block text-xs sm:text-base font-semibold whitespace-nowrap">{limitLabel(limit)}</span>
              <span className="block text-xs">{state}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
