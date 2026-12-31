/**
 * The climb as a table, with what a driver is.
 */

import { useEffect, useMemo, useRef } from 'react';
import { useClimbStore } from '../../state/climbStore';
import { TermRows } from './TermRows';

const BLOCK_ROWS = 50;
const NEAR_BOTTOM_PX = 80;

/** The step, when it is in the block that starts at `from`. */
const within = (from: number, step: number | null) =>
  step !== null && step >= from && step < from + BLOCK_ROWS ? step : null;

export function ClimbSidebar() {
  const terms = useClimbStore((s) => s.terms);
  const selected = useClimbStore((s) => s.selectedStep);
  const setSelectedStep = useClimbStore((s) => s.setSelectedStep);
  const scrollerRef = useRef<HTMLDivElement>(null);
  /** Keep the newest row in view until the reader scrolls up */
  const followRef = useRef(true);
  const lastTopRef = useRef(0);
  const start = useClimbStore((s) => s.start);

  const blocks = useMemo(() => {
    const all = [];
    for (let from = 0; from < terms.length; from += BLOCK_ROWS) all.push({ from, terms: terms.slice(from, from + BLOCK_ROWS) });
    return all;
  }, [terms]);

  useEffect(() => {
    followRef.current = true;
  }, [start]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (scroller && selected === null && followRef.current) scroller.scrollTop = scroller.scrollHeight;
  }, [terms, selected]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const row = selected === null ? null : scroller?.querySelector<HTMLElement>(`[data-step="${selected}"]`);
    if (!scroller || !row) return;
    const header = 32;
    if (row.offsetTop < scroller.scrollTop + header) scroller.scrollTop = row.offsetTop - header;
    else if (row.offsetTop + row.offsetHeight > scroller.scrollTop + scroller.clientHeight) {
      scroller.scrollTop = row.offsetTop + row.offsetHeight - scroller.clientHeight;
    }
  }, [selected]);

  const onScroll = () => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const { scrollTop, scrollHeight, clientHeight } = scroller;
    if (scrollHeight - scrollTop - clientHeight < NEAR_BOTTOM_PX) followRef.current = true;
    else if (scrollTop < lastTopRef.current) followRef.current = false;
    lastTopRef.current = scrollTop;
  };

  return (
    <div className="h-full flex flex-col">
      <section className="p-4">
        <h2 className="font-semibold theme-heading">No size limit</h2>
        <p className="text-sm theme-muted mt-1">
          The graph stops at 10¹². The climb only stops when a number takes too long to factor.
        </p>
        <p className="text-sm theme-muted mt-2">
          <strong className="text-theme-text">Driver:</strong> a group of small prime factors that often stays from one number to the
          next, and tends to push the sequence up or down while it lasts.
        </p>
      </section>

      {terms.length > 0 && (
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          className="relative flex-1 min-h-0 max-h-[60dvh] lg:max-h-none overflow-y-auto theme-scrollbar border-t border-theme-border"
        >
          <table className="w-full table-fixed text-[13px]">
            <caption className="sr-only">Numbers in the climb, with factors, digits and driver</caption>
            <thead className="sticky top-0 bg-theme-panel text-left theme-muted">
              <tr className="h-8">
                <th scope="col" className="w-14 pl-4 font-medium">
                  Step
                </th>
                <th scope="col" className="px-2 font-medium">
                  Number, factors
                </th>
                <th scope="col" className="w-12 px-1 font-medium text-right">
                  Digits
                </th>
                <th scope="col" className="w-[5.5rem] pl-2 pr-3 font-medium">
                  Driver
                </th>
              </tr>
            </thead>
            {blocks.map((block) => (
              <TermRows
                key={block.from}
                firstStep={block.from}
                terms={block.terms}
                selected={within(block.from, selected)}
                tabStop={within(block.from, selected ?? terms.length - 1)}
                onSelect={setSelectedStep}
              />
            ))}
          </table>
        </div>
      )}
    </div>
  );
}
