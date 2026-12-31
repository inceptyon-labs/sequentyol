/**
 * State of the friends view: the trophy book and the scan that fills it.
 */

import { create } from 'zustand';
import type { ScanMessage } from '../core/friends.worker';
import { EMPTY_BOOK, loadBook, mergeLoops, saveBook, type TrophyBook } from './trophies';

interface FriendsState {
  book: TrophyBook;
  /** First numbers of the loops added by the latest scan; null before any scan */
  added: readonly number[] | null;
  scan: { readonly limit: number; readonly fraction: number } | null;
  failed: boolean;
  scanTo: (limit: number) => void;
  cancelScan: () => void;
  clearBook: () => void;
}

let worker: Worker | null = null;

export const useFriendsStore = create<FriendsState>((set, get) => {
  // The scan needs up to 80 MB, so its worker goes away as soon as it is done.
  const close = (state: Partial<FriendsState>) => {
    if (worker) {
      worker.onmessage = null;
      worker.onerror = null;
      worker.terminate();
      worker = null;
    }
    set({ scan: null, ...state });
  };

  const update = (book: TrophyBook, added: readonly number[] | null) => {
    saveBook(book);
    close({ book, added });
  };

  return {
    book: loadBook(),
    added: null,
    scan: null,
    failed: false,
    scanTo: (limit) => {
      if (get().scan) return;
      set({ scan: { limit, fraction: 0 }, failed: false, added: null });
      try {
        worker = new Worker(new URL('../core/friends.worker.ts', import.meta.url), { type: 'module' });
      } catch {
        close({ failed: true });
        return;
      }
      worker.onerror = () => close({ failed: true });
      worker.onmessage = (event: MessageEvent<ScanMessage>) => {
        if (!get().scan) return;
        if (event.data.type === 'progress') {
          set({ scan: { limit, fraction: event.data.fraction } });
          return;
        }
        const { book } = get();
        // Another tab may have scanned further since this one loaded.
        const saved = loadBook();
        const known = mergeLoops(book.loops, saved.loops).loops;
        const { loops, added } = mergeLoops(known, event.data.loops);
        update({ scannedLimit: Math.max(limit, book.scannedLimit, saved.scannedLimit), loops }, added);
      };
      worker.postMessage(limit);
    },
    cancelScan: () => close({}),
    clearBook: () => update(EMPTY_BOOK, null),
  };
});
