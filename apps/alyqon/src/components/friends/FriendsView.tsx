/**
 * Searches for perfect, amicable and sociable numbers and keeps what it finds.
 */

import { useMemo } from 'react';
import { Button } from '@sequentyol/ui';
import { useFriendsStore } from '../../state/friendsStore';
import { kindOf, SCAN_LIMITS, type TrophyKind } from '../../state/trophies';
import { limitLabel, ScanSteps } from './ScanSteps';
import { TrophyGroup } from './TrophyGroup';
import { WorkedPair } from './WorkedPair';

const KIND_ORDER: readonly TrophyKind[] = ['perfect', 'amicable', 'sociable'];
const LAST_LIMIT = SCAN_LIMITS[SCAN_LIMITS.length - 1] ?? 0;

export function FriendsView() {
  const book = useFriendsStore((s) => s.book);
  const added = useFriendsStore((s) => s.added);
  const scan = useFriendsStore((s) => s.scan);
  const failed = useFriendsStore((s) => s.failed);
  const cancelScan = useFriendsStore((s) => s.cancelScan);
  const clearBook = useFriendsStore((s) => s.clearBook);
  const addedSet = useMemo(() => new Set(added), [added]);

  const onClear = () => {
    if (window.confirm(`Clear the trophy book? This removes ${book.loops.length} finds and locks the scans again.`)) clearBook();
  };

  const message = () => {
    if (scan) return `Scanning up to ${limitLabel(scan.limit)}.`;
    if (failed) return 'The scan failed. Try again.';
    if (added) {
      const kinds = book.loops.filter((loop) => addedSet.has(loop[0] ?? 0)).map(kindOf);
      const counts = KIND_ORDER.map((kind) => [kinds.filter((k) => k === kind).length, kind] as const).filter(([count]) => count > 0);
      return counts.length === 0 ? 'Nothing new.' : `New: ${counts.map(([count, kind]) => `${count} ${kind}`).join(', ')}.`;
    }
    return book.scannedLimit === 0 ? 'Start with the numbers up to 1,000.' : '';
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto theme-scrollbar">
      <div className="mx-auto max-w-6xl space-y-10 p-4 lg:p-8">
        <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
          <div className="space-y-4">
            <header>
              <h2 className="text-2xl font-semibold tracking-tight theme-heading sm:text-3xl">Numbers that lead back to themselves</h2>
              <p className="mt-2 max-w-xl theme-muted">
                Add up everything that divides a number, except itself, to get the next number. A few numbers bring you back to the start.
                Scan to find them.
              </p>
            </header>
            <ScanSteps />
            <div className="flex items-center gap-3 min-h-8 text-sm">
              <p role="status" className="font-semibold">
                {message()}
              </p>
              {scan && (
                <>
                  <div
                    role="progressbar"
                    aria-label="Scan progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.floor(scan.fraction * 100)}
                    className="flex-1 h-2 rounded-full bg-theme-border overflow-hidden"
                  >
                    <div className="h-full bg-theme-primary" style={{ width: `${scan.fraction * 100}%` }} />
                  </div>
                  <Button size="sm" variant="secondary" onClick={cancelScan}>
                    Stop
                  </Button>
                </>
              )}
            </div>
            <p className="text-sm theme-muted">
              {book.scannedLimit > 0 && `You have every loop whose numbers are all ${book.scannedLimit.toLocaleString()} or less. `}
              A loop with a number above the limit needs a higher limit.
              {book.scannedLimit === LAST_LIMIT && ' This is the highest limit here. More loops exist above it.'}
            </p>
          </div>
          <WorkedPair />
        </div>

        <div className="grid gap-x-12 gap-y-8 lg:grid-cols-3">
          {KIND_ORDER.map((kind) => (
            <TrophyGroup key={kind} kind={kind} loops={book.loops.filter((loop) => kindOf(loop) === kind)} added={addedSet} />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t theme-border pt-4 text-sm theme-muted">
          <p>The book is saved in this browser. Pick a find to see it in the graph.</p>
          <Button size="sm" variant="secondary" onClick={onClear} disabled={book.scannedLimit === 0 && book.loops.length === 0}>
            Clear the book
          </Button>
        </div>
      </div>
    </div>
  );
}
